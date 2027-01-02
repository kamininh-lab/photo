// 吹上の浜と、灯りの町。箱庭を面で組む。x = 右、y = 上、z = 奥（海の方）
using System;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Sekai : Ba
    {
        public readonly Kata jimen = new Kata("jimen", false, 32768), ie = new Kata("ie", false, 65536), umi = new Kata("umi", false, 32768);
        public const float MATI = 1.2f, MX0 = -4, MX1 = 33;      // 町の地面の高さと、左右のはし
        uint r = 20270102; float R() { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return (r & 0xffffff) / 16777216f; } float R(float a, float b) { return a + (b - a) * R(); }

        public static float Hama(float x, float z) { float y; if (z < 1) y = 1.0f + .25f * M.Sin(x * .35f) * M.C1((1 - z) * .3f); else if (z < 17) y = M.Lerp(1.0f, 0, M.IO((z - 1) / 16) * .55f + (z - 1) / 16 * .45f); else y = -(z - 17) * .085f; return y + .035f * (M.Mura(x * .9f + z * 1.7f) + M.Mura(x * .33f - z * .8f) - 1); }
        static float Dan(float x, float a, float b) { return M.C1((x - a) / (b - a)); }
        /// <summary>歩く所の高さ</summary>
        public static float Takasa(float x, float z)
        {
            float h = Hama(x, z); if (x > MX0 - 2.4f && x < MX0 + .01f && z > 1.9f && z < 6.1f) return M.Max(h, M.Lerp(h, MATI, M.Floor(Dan(x, MX0 - 2.4f, MX0 - .2f) * 4 + .2f) / 4)); if (x >= MX0 && x <= MX1 && z < 14) return MATI; if (x > MX1 && x < MX1 + 2.4f && z > 1.9f && z < 6.1f) return M.Max(h, M.Lerp(MATI, h, M.Floor(Dan(x, MX1, MX1 + 2.4f) * 4 + .2f) / 4)); if (z > 15.2f && M.Abs(x - 50.5f) < 1.0f) return z > 17.5f ? .06f + M.Floor(M.Clamp((z - 17.5f) / .28f + 1, 0, 4)) * .235f : M.Max(h, .06f); return h;
        }
        public override float Taka(float x, float z) { return Takasa(x, z); }
        readonly Kata iwa = new Kata("iwa", false, 4096); bool iwamiti_; /// <summary>引き潮の時だけ出る、塔への石の道</summary>
        public bool iwamiti { get { return iwamiti_; } set { if (value == iwamiti_) return; iwamiti_ = value; if (value) tatu.Add(iwa); else tatu.Remove(iwa); } }
        public override bool Tooru(float x, float z, float r_ = .28f) { if (iwamiti && M.Abs(x - 50.5f) < .75f && z > 15.5f && z < 19.25f) return true; return z >= .4f && z <= 16.2f && x >= -38 && x <= 53 && base.Tooru(x, z, r_); }

        public Sekai() { Jimen(); Umi(); Mati(); HamaMono(); Tou(); Matu(); Iwamiti_(); tatu.Add(jimen); tatu.Add(ie); mizu.Add(umi); }

        void Jimen()
        {
            var m = jimen; const float d = 1f; for (float z = -14; z < 42; z += d) for (float x = -56; x < 78; x += d)
                {
                    if (x > MX0 + .5f && x < MX1 - 1.5f && z < 12.5f) continue; V3 a = H(x, z), b = H(x + d, z), c = H(x + d, z + d), e = H(x, z + d); int men = R() < .22f ? 29 : 0; m.Men(men, 0xffffff, 0, 1); uint k = Kata.K(men, 0, 0, 1); float s = .5f; m.P(a, N(x, z), m.iro, x * s, z * s, k); m.P(b, N(x + d, z), m.iro, (x + d) * s, z * s, k); m.P(c, N(x + d, z + d), m.iro, (x + d) * s, (z + d) * s, k); m.P(e, N(x, z + d), m.iro, x * s, (z + d) * s, k);
                }
            // 町の地面：道は石畳、家の下と手前は土
            m.Men(8); m.kage = 1; float y = MATI; for (float x = MX0; x < MX1; x += 1) for (float z = -14; z < 14; z += 1) { bool miti = z >= 2 && z < 6; bool yoko = Math.Abs(x - 14.5f) < 1.1f && z >= 6; m.Men(miti || yoko ? 23 : 8, miti ? 0xfff4ec : 0xe8dccc); m.R(new V3(x, y, z), new V3(x + 1, y, z), new V3(x + 1, y, z + 1), new V3(x, y, z + 1), 1, x * .5f, z * .5f); }
            // 石垣
            m.kage = .6f; m.Men(7); m.R(new V3(MX0, -.6f, 14), new V3(MX0, -.6f, -14), new V3(MX0, y, -14), new V3(MX0, y, 14), .7f); m.R(new V3(MX1, -.6f, -14), new V3(MX1, -.6f, 14), new V3(MX1, y, 14), new V3(MX1, y, -14), .7f); m.R(new V3(MX1, -.8f, 14), new V3(MX0, -.8f, 14), new V3(MX0, y, 14), new V3(MX1, y, 14), .7f);
            // 段々
            for (int i = 0; i < 4; i++) { float h = Hama(MX0 - 1, 4) + (y - Hama(MX0 - 1, 4)) * (i + 1) / 4f; m.Men(7, 0xfff0e0); m.Hako(MX0 - 2.4f + i * .6f, -.2f, 2, MX0 + .02f, h, 6, 23); m.Hako(MX1 - .02f, -.2f, 2, MX1 + 2.4f - i * .6f, h, 6, 23); }
            for (int s = 0; s < 2; s++) foreach (var z in new[] { 1.75f, 6f }) { float x0 = s == 0 ? MX0 - 2.5f : MX1 - .2f; m.Men(7, 0xe8e0d8); m.Hako(x0, -.3f, z, x0 + 2.7f, y + .28f, z + .28f, 11); K(x0, z, x0 + 2.7f, z + .28f); }
            K(MX0 - .2f, -2, MX0 + .25f, 1.9f); K(MX0 - .2f, 6.1f, MX0 + .25f, 14.2f); K(MX1 - .25f, -2, MX1 + .2f, 1.9f); K(MX1 - .25f, 6.1f, MX1 + .2f, 14.2f); K(MX0, 13.5f, MX1, 14.3f);
        }
        static V3 H(float x, float z) { return new V3(x, Hama(x, z), z); }
        static uint N(float x, float z) { return Kata.Muki(new V3(Hama(x - .5f, z) - Hama(x + .5f, z), 1, Hama(x, z - .5f) - Hama(x, z + .5f)).Norm); }
        void Umi()
        {
            var m = umi; for (float z = 7; z < 400; ) { float dz = z < 30 ? 1 : z < 60 ? 3 : z < 130 ? 12 : 45; for (float x = z < 30 ? -56 : -300; x < (z < 30 ? 78 : 300); ) { float dx = z < 30 ? 1.5f : 20; uint k = 0; m.P(new V3(x, 0, z), 0, 0xffffffffu, Hama(x, z), 0, k); m.P(new V3(x + dx, 0, z), 0, 0xffffffffu, Hama(x + dx, z), 0, k); m.P(new V3(x + dx, 0, z + dz), 0, 0xffffffffu, Hama(x + dx, z + dz), 0, k); m.P(new V3(x, 0, z + dz), 0, 0xffffffffu, Hama(x, z + dz), 0, k); x += dx; } z += dz; }
            // 水平線まで。塔の上から見ても、海が空にとどく
            var oz = new float[] { 402, 560, 860, 1500, 2600, 4100 }; for (int i = 0; i + 1 < oz.Length; i++) for (float x = -3000; x < 3000; x += 300) { m.P(new V3(x, 0, oz[i]), 0, 0xffffffffu, -9, 0, 0); m.P(new V3(x + 300, 0, oz[i]), 0, 0xffffffffu, -9, 0, 0); m.P(new V3(x + 300, 0, oz[i + 1]), 0, 0xffffffffu, -9, 0, 0); m.P(new V3(x, 0, oz[i + 1]), 0, 0xffffffffu, -9, 0, 0); }
            // 左右の、画面のはしの海
            foreach (var s in new[] { -300f, 78f }) for (float z = 7; z < 30; z += 3) { float e = s < 0 ? -56 : 300; m.P(new V3(s, 0, z), 0, 0xffffffffu, Hama(0, z), 0, 0); m.P(new V3(e, 0, z), 0, 0xffffffffu, Hama(0, z), 0, 0); m.P(new V3(e, 0, z + 3), 0, 0xffffffffu, Hama(0, z + 3), 0, 0); m.P(new V3(s, 0, z + 3), 0, 0xffffffffu, Hama(0, z + 3), 0, 0); }
        }

        // ---- 家 ----
        /// <summary>瓦や波板の、山形の屋根。棟は左右に通る</summary>
        void Yane(float x0, float x1, float z0, float z1, float y, float taka, int men, int rgb)
        {
            var m = ie; float zc = (z0 + z1) * .5f, e = .55f, h0 = y - .12f; m.Men(men, rgb); float L = M.Sqrt((zc - z0 + e) * (zc - z0 + e) + taka * taka); m.R(new V3(x0 - .4f, h0, z0 - e), new V3(x1 + .4f, h0, z0 - e), new V3(x1 + .4f, y + taka, zc), new V3(x0 - .4f, y + taka, zc), .8f); m.R(new V3(x1 + .4f, h0, z1 + e), new V3(x0 - .4f, h0, z1 + e), new V3(x0 - .4f, y + taka, zc), new V3(x1 + .4f, y + taka, zc), .8f);
            m.Men(2, 0xd8c8c0); m.kage = .7f; m.Hako(x0 - .42f, h0 - .16f, z0 - e - .03f, x1 + .42f, h0 + .02f, z0 - e + .07f, -1, true); m.Hako(x0 - .42f, h0 - .16f, z1 + e - .07f, x1 + .42f, h0 + .02f, z1 + e + .03f, -1, true); m.Men(men, E3(rgb, .72f)); m.Hako(x0 - .45f, y + taka - .08f, zc - .13f, x1 + .45f, y + taka + .14f, zc + .13f);
            foreach (var x in new[] { x0, x1 }) { bool hi = x == x0; m.Men(6, 0xc8b8a8); V3 a = new V3(x, y - .05f, hi ? z1 : z0), b = new V3(x, y - .05f, hi ? z0 : z1), c = new V3(x, y + taka - .05f, zc); m.Q(a, b, c, c, 0, 0, (z1 - z0) * .5f, taka * .5f, .8f); m.Men(2, 0xd0c0b8); float s = hi ? -.4f : .4f; m.R(new V3(x + s, h0 - .15f, z0 - e), new V3(x + s, y + taka - .1f, zc), new V3(x + s, y + taka + .08f, zc), new V3(x + s, h0 + .05f, z0 - e)); m.R(new V3(x + s, y + taka - .1f, zc), new V3(x + s, h0 - .15f, z1 + e), new V3(x + s, h0 + .05f, z1 + e), new V3(x + s, y + taka + .08f, zc)); }
        }
        static int E3(int rgb, float k) { return (int)((rgb >> 16 & 255) * k) << 16 | (int)((rgb >> 8 & 255) * k) << 8 | (int)((rgb & 255) * k); }
        void Mado_(float x, float y, float z, float w, float h, int men, float hikaru) { var m = ie; m.Men(2, 0xc0a898); m.kage = .9f; m.Hako(x - w / 2 - .09f, y - .09f, z - .07f, x + w / 2 + .09f, y + h + .09f, z + .02f); m.Men(men, 0xffffff, hikaru, hikaru > 0 ? 3 : 0); m.Q(new V3(x - w / 2, y, z - .075f), new V3(x + w / 2, y, z - .075f), new V3(x + w / 2, y + h, z - .075f), new V3(x - w / 2, y + h, z - .075f), 0, 0, M.Max(1, M.Floor(w / h + .3f)), 1); if (hikaru > 0) akari.Add(new Akari { p = new V3(x, y + h * .5f, z - .8f), r = 4.2f, tuyo = 1.5f * hikaru / .16f, rgb = 0xffb060, k = .5f, yure = .05f }); }
        void Ie(float x, float z, float w, float d, float h, float taka, int kabe_, int yane, int yaneIro, int iro, int kata)
        {
            var m = ie; float y = MATI, x0 = x - w / 2, x1 = x + w / 2, z1 = z + d; m.kage = .55f; m.Men(7, 0xd8d0c8); m.Hako(x0 - .12f, y, z - .12f, x1 + .12f, y + .22f, z1 + .12f, 11); m.Men(kabe_, iro); m.Hako(x0, y + .22f, z, x1, y + h, z1); m.Men(3, 0xc8b0a0); m.Hako(x0 - .03f, y + .22f, z - .03f, x1 + .03f, y + 1.0f, z1); for (int i = 0; i <= 2; i++) { float xx = M.Lerp(x0, x1, i / 2f); m.Men(2, 0xe0d0c8); m.Hako(xx - .1f, y + .2f, z - .07f, xx + .1f, y + h, z + .05f); } m.Hako(x0, y + h - .22f, z - .08f, x1, y + h, z + .05f);
            Yane(x0, x1, z, z1, y + h, taka, yane, yaneIro); K(x0 - .1f, z - .15f, x1 + .1f, z1);
            float q = w / 4; if (kata == 0) { Mado_(x - q, y + .25f, z - .02f, 1.5f, 1.75f, 14, .16f); Mado_(x + q, y + 1.15f, z, 1.3f, .9f, 39, .14f); }
            else if (kata == 1) { Mado_(x - q, y + .25f, z - .02f, 1.9f, 1.75f, 14, .19f); Mado_(x + q, y + 1.1f, z, 1.5f, .95f, 15, 0); m.Men(24, 0xffffff); for (int i = 0; i < 3; i++) m.Ita(x - q - .66f + i * .66f, y + 1.35f, z - .3f, .64f, .85f, 0, 0); m.Men(2); m.Hako(x - q - 1.1f, y + 2.16f, z - .34f, x - q + 1.1f, y + 2.24f, z - .26f); }
            else if (kata == 2) { Mado_(x, y + .25f, z - .02f, 2.4f, 1.8f, 16, 0); Mado_(x + q * 1.3f, y + 1.15f, z, .8f, .8f, 15, 0); }
            else { Mado_(x + q, y + .25f, z - .02f, 1.5f, 1.75f, 14, .15f); Mado_(x - q, y + 1.15f, z, 1.4f, .9f, 39, .13f); }
        }
        void Hasira(float x, float z) { var m = ie; float y = Takasa(x, z); m.Men(11, 0xd8d0c8); m.Bou(new V3(x, y, z), new V3(x, y + 6.4f, z), .15f, .10f, 7, true); m.Men(2, 0xb0a098); m.Hako(x - .75f, y + 5.7f, z - .05f, x + .75f, y + 5.82f, z + .05f); m.Hako(x - .55f, y + 5.1f, z - .05f, x + .55f, y + 5.2f, z + .05f); m.Men(19, 0x9098a0); m.Bou(new V3(x + .32f, y + 4.3f, z), new V3(x + .32f, y + 4.95f, z), .18f, .18f, 8, true); K(x - .15f, z - .15f, x + .15f, z + .15f); }
        void Densen(float x0, float z0, float x1, float z1) { var m = ie; m.Men(21, 0x1a1620); foreach (var o in new[] { -.65f, 0f, .65f }) m.Tuna(new V3(x0 + o, Takasa(x0, z0) + 5.9f, z0), new V3(x1 + o, Takasa(x1, z1) + 5.9f, z1), .5f, .018f); }
        /// <summary>帝国の灯り。赤い筋の柱の上に、消えない白い灯</summary>
        void Tomosibi(float x, float z, float h = 3.5f)
        {
            var m = ie; float y = Takasa(x, z); m.kage = .8f; m.Men(19); m.Hako(x - .26f, y, z - .26f, x + .26f, y + .35f, z + .26f); m.Men(20, 0xffffff, .5f, 5); m.Hako(x - .11f, y + .35f, z - .11f, x + .11f, y + h, z + .11f); m.Men(19, 0xd8d0d0); m.Hako(x - .30f, y + h, z - .30f, x + .30f, y + h + .10f, z + .30f, -1, true); m.Hako(x - .36f, y + h + .62f, z - .36f, x + .36f, y + h + .76f, z + .36f, -1, true); m.Men(21, 0xffe8b0, .42f, 4); m.Hako(x - .20f, y + h + .10f, z - .20f, x + .20f, y + h + .62f, z + .20f); m.Men(21, 0xc03040); m.Bou(new V3(x, y + h + .76f, z), new V3(x, y + h + 1.05f, z), .1f, .01f, 5);
            akari.Add(new Akari { p = new V3(x, y + h + .2f, z - .25f), r = 9.5f, tuyo = 3.4f, rgb = 0xffdca0, k = .16f, kasa = true, teikoku = true }); K(x - .26f, z - .26f, x + .26f, z + .26f);
        }
        void Hako_(float x, float z, float s, int men = 26, int n = 1) { var m = ie; float y = Takasa(x, z); m.kage = .6f; for (int i = 0; i < n; i++) { float o = (i % 2) * .06f; m.Men(men, 0xf0e4d8); m.uv = 1 / s; V3 a = new V3(x - s / 2 + o, y, z - s / 2); m.R(a, a + new V3(s, 0, 0), a + new V3(s, s * .8f, 0), a + new V3(0, s * .8f, 0), .6f); m.R(a + new V3(s, 0, 0), a + new V3(s, 0, s), a + new V3(s, s * .8f, s), a + new V3(s, s * .8f, 0), .6f); m.R(a + new V3(0, 0, s), a, a + new V3(0, s * .8f, 0), a + new V3(0, s * .8f, s), .6f); m.R(a + new V3(0, s * .8f, 0), a + new V3(s, s * .8f, 0), a + new V3(s, s * .8f, s), a + new V3(0, s * .8f, s)); m.uv = .5f; y += s * .8f; } K(x - s / 2, z - s / 2, x + s / 2, z + s / 2); }
        void Kusa(float x, float z, float s, int men = 13, int rgb = 0xffffff) { var m = ie; float y = Takasa(x, z) - .03f; m.Men(men, rgb); m.Ita(x, y, z, s, s, R(-.35f, .35f), .35f); m.Ita(x, y, z + .02f, s, s, R(1.1f, 1.9f), .35f); }
        public readonly List<float[]> kanban = new List<float[]>();      // 立て札の場所（x、z、幅、下、上）。人のひとりごとの札が、字をかくさないように
        void Kanban(float x, float z, float w, float h, float taka, int men, float hikaru = 0) { var m = ie; float y = Takasa(x, z); kanban.Add(new[] { x, z, w, y + taka, y + taka + h }); m.Men(2); m.Hako(x - w / 2 + .1f, y, z, x - w / 2 + .22f, y + taka + h, z + .1f); m.Hako(x + w / 2 - .22f, y, z, x + w / 2 - .1f, y + taka + h, z + .1f); m.Men(men, 0xffffff, hikaru, 2); m.Ita(x, y + taka, z - .02f, w, h, 0, 0, 0, 1, 0, 1, 1); K(x - w / 2, z - .05f, x + w / 2, z + .15f); }

        void Mati()
        {
            Ie(.6f, 8.2f, 6.2f, 4.4f, 2.9f, 1.7f, 6, 4, 0xffffff, 0xfff0e0, 1); Ie(8.6f, 8.6f, 5.6f, 4.2f, 2.6f, 1.5f, 3, 5, 0xffffff, 0xe8d8c8, 0); Ie(20.2f, 8.2f, 6.6f, 4.6f, 3.1f, 1.8f, 6, 4, 0xe8f0ff, 0xf0e8e0, 3); Ie(28.2f, 8.8f, 5.4f, 4.0f, 2.5f, 1.3f, 5, 5, 0xe0c8b8, 0xd8d8e0, 2);
            var m = ie; float y = MATI;
            // 魚屋の店先、自動販売機、布告
            m.Men(35, 0xffffff, .05f, 2); m.Hako(-1.9f, y + 2.35f, 7.86f, .0f, y + 3.05f, 8.0f); Hako_(2.0f, 7.3f, .8f, 26, 2); Hako_(2.95f, 7.45f, .7f, 26); Hako_(3.5f, 7.1f, .6f, 26);
            m.Men(21, 0xb82c34); m.kage = .7f; m.Hako(11.9f, y, 7.5f, 12.9f, y + 1.95f, 8.2f); m.Men(27, 0xffffff, .13f, 5); m.Q(new V3(11.9f, y, 7.48f), new V3(12.9f, y, 7.48f), new V3(12.9f, y + 1.95f, 7.48f), new V3(11.9f, y + 1.95f, 7.48f), 0, 0, 1, 1); K(11.9f, 7.5f, 12.9f, 8.2f); akari.Add(new Akari { p = new V3(12.4f, y + 1.2f, 6.7f), r = 5, tuyo = 1.6f, rgb = 0x9cd8ff, k = .4f, teikoku = true });
            Kanban(16.6f, 7.2f, 1.25f, 1.5f, .75f, 28); Kanban(-2.9f, 7.0f, 1.5f, .8f, 1.0f, 34);
            Hasira(5.2f, 6.9f); Hasira(15.9f, 7.3f); Hasira(25.0f, 6.9f); Densen(5.2f, 6.9f, 15.9f, 7.3f); Densen(15.9f, 7.3f, 25, 6.9f); Densen(-14.2f, 7.5f, 5.2f, 6.9f); Densen(25, 6.9f, 36.5f, 7.5f); Hasira(-14.2f, 7.5f); Hasira(36.5f, 7.5f);
            Tomosibi(4.3f, 1.3f); Tomosibi(13.25f, 6.9f); Tomosibi(22.6f, 1.3f); Tomosibi(30.6f, 1.3f); Tomosibi(-3.2f, 1.0f, 3.2f);
            // 裏の垣根と、海ぞいの手すり
            for (float x = MX0 + .4f; x < MX1 - .3f; x += 2.2f) { m.Men(18); m.Bou(new V3(x, y, 13.3f), new V3(x, y + 1.05f, 13.3f), .05f, .05f, 5); } foreach (var h in new[] { .55f, .95f }) m.Bou(new V3(MX0 + .3f, y + h, 13.3f), new V3(MX1 - .4f, y + h, 13.3f), .035f, .035f, 4);
            // 手前（ぼける所）：道の手前の垣、樽、草、網
            for (float x = MX0 + .6f; x < MX1; x += 1.0f) { if (x % 9 > 7.2f) continue; m.Men(18, 0xd0c8b0); m.Ita(x, y, -1.6f + R(-.05f, .05f), 1.0f, .85f, 0, 0, 0, .5f, 0, .42f); } Hako_(1.2f, .6f, .8f); Hako_(9.4f, .4f, .9f, 26, 2); Hako_(18.2f, .5f, .8f); Hako_(27.0f, .4f, .9f, 26, 1); for (int i = 0; i < 70; i++) { float x = R(MX0 + .5f, MX1 - .5f); Kusa(x, R(-1.3f, .7f), R(.6f, 1.1f), R() < .3f ? 30 : 13); } for (int i = 0; i < 40; i++) Kusa(R(MX0 + .5f, MX1 - .5f), R(6.6f, 7.9f), R(.45f, .8f), R() < .25f ? 30 : 13);
            // 網干し
            m.Men(2); foreach (var x in new[] { 17.3f, 23.0f }) m.Bou(new V3(x, y, 7.0f), new V3(x, y + 2.3f, 7.0f), .06f, .05f, 5); m.Bou(new V3(17.3f, y + 2.2f, 7), new V3(23, y + 2.2f, 7), .04f, .04f, 4); m.Men(17, 0xa0e0d0); m.Q(new V3(17.4f, y + .4f, 6.95f), new V3(19.3f, y + .55f, 6.95f), new V3(19.3f, y + 2.2f, 7), new V3(17.4f, y + 2.2f, 7), 0, 0, 1, .9f, .8f);
        }

        void Fune(float x, float z, float kaku, int rgb)
        {
            var m = ie; float y = Hama(x, z) + .02f, c = M.Cos(kaku), s = M.Sin(kaku); Func<float, float, float, V3> f = (a, b, h) => new V3(x + a * c - b * s, y + h, z + a * s + b * c); const int N = 9; V3[] so = new V3[N + 1], ss = new V3[N + 1], ko = new V3[N + 1], ks = new V3[N + 1]; for (int i = 0; i <= N; i++) { float t = (float)i / N * 2 - 1, w = .78f * M.Sqrt(M.Max(0, 1 - M.Pow(M.Max(0, t * .98f), 2.4f))) * (t < -.8f ? .9f : 1), so_ = .78f + .42f * M.Max(0, t) * M.Max(0, t), a = t * 2.3f; so[i] = f(a, -w, so_); ss[i] = f(a * .9f, -w * .55f, 0); ko[i] = f(a, w, so_); ks[i] = f(a * .9f, w * .55f, 0); }
            for (int i = 0; i < N; i++) { float u = i * .25f; m.Men(32, rgb); m.Q(ss[i], ss[i + 1], so[i + 1], so[i], u, 0, u + .25f, 1, .7f); m.Q(ks[i + 1], ks[i], ko[i], ko[i + 1], u, 0, u + .25f, 1, .7f); m.Men(25, 0xa89888); V3 a = V3.Lerp(ss[i], so[i], .35f), b = V3.Lerp(ss[i + 1], so[i + 1], .35f), c2 = V3.Lerp(ks[i + 1], ko[i + 1], .35f), d = V3.Lerp(ks[i], ko[i], .35f); m.Q(a, b, c2, d, u, 0, u + .25f, .6f); m.Men(3, 0xf0e0c8); m.Bou(so[i], so[i + 1], .05f, .05f, 4); m.Bou(ko[i], ko[i + 1], .05f, .05f, 4); } m.Men(32, rgb); m.Q(ks[0], ss[0], so[0], ko[0], 0, 0, .6f, 1, .7f); m.Men(3, 0xd0c0a8); m.Hako(x - .15f, y + .6f, z - .7f, x + .15f, y + .66f, z + .7f); K(x - 2.2f, z - .8f, x + 2.2f, z + .8f);
        }
        void Iwa(float x, float z, float s, int rgb = 0xffffff)
        {
            var m = ie; m.Men(22, rgb); float y = Hama(x, z) - s * .3f; const int K_ = 7; V3[,] p = new V3[4, K_ + 1]; for (int j = 0; j < 4; j++) for (int i = 0; i <= K_; i++) { float a = (i % K_) * 2 * M.PI / K_, q = s * new[] { 1f, .95f, .68f, .12f }[j] * (.8f + .4f * M.Mura((i % K_) * 7.3f + j * 3.1f + x)); p[j, i] = new V3(x + M.Cos(a) * q, y + s * new[] { 0f, .55f, 1.0f, 1.25f }[j] * (.85f + .3f * M.Mura((i % K_) * 3.7f + x * 2)), z + M.Sin(a) * q * .8f); }
            for (int j = 0; j < 3; j++) for (int i = 0; i < K_; i++) m.R(p[j, i], p[j, i + 1], p[j + 1, i + 1], p[j + 1, i], j == 0 ? .6f : .9f); K(x - s * .8f, z - s * .6f, x + s * .8f, z + s * .6f);
        }
        void HamaMono()
        {
            var m = ie; Fune(-24.5f, 5.2f, .12f, 0xffffff); Fune(-15.2f, 4.0f, -.16f, 0xa8d8f0); Iwa(-34.5f, 12.5f, 1.5f); Iwa(-36.2f, 10.2f, 1.0f); Iwa(-32.8f, 14.6f, .6f); Iwa(-19.5f, 16.8f, .5f); Iwa(38.5f, 15.5f, .9f); Iwa(52.5f, 9.5f, 1.6f); Iwa(51.6f, 12.2f, .8f); Iwa(54.5f, 13.5f, 1.9f);
            // 夜の浜を閉ざす柵。赤い筋の杭と、立入禁止の札
            for (float x = -12; x <= -6.4f; x += 1.4f) { float y = Hama(x, 10.5f); m.Men(20, 0xffffff, .5f, 5); m.Hako(x - .08f, y - .1f, 10.42f, x + .08f, y + 1.25f, 10.58f); m.Men(19); m.Hako(x - .13f, y + 1.25f, 10.37f, x + .13f, y + 1.35f, 10.63f); } for (int k = 0; k < 2; k++) for (float x = -12; x < -6.5f; x += 1.4f) { m.Men(21, 0xff3048, .55f, 4); m.Tuna(new V3(x, Hama(x, 10.5f) + .55f + k * .45f, 10.5f), new V3(x + 1.4f, Hama(x + 1.4f, 10.5f) + .55f + k * .45f, 10.5f), .05f, .018f, 4); } K(-12.1f, 10.35f, -4, 10.65f); akari.Add(new Akari { p = new V3(-9.2f, 1.2f, 10.2f), r = 4.5f, tuyo = 1.0f, rgb = 0xff3850, k = .3f, teikoku = true });
            Kanban(-9.3f, 7.8f, 1.7f, .95f, .85f, 33, .05f); Tomosibi(-12.8f, 8.6f, 3.4f);
            // 網干しと浮き、流木、草
            foreach (var x in new[] { -21.0f, -18.6f }) { m.Men(2); m.Bou(new V3(x, Hama(x, 7.6f) - .1f, 7.6f), new V3(x + .05f, Hama(x, 7.6f) + 2.0f, 7.6f), .07f, .05f, 5); } m.Bou(new V3(-21.1f, 2.5f, 7.6f), new V3(-18.5f, 2.5f, 7.6f), .05f, .05f, 5); m.Men(17, 0x90e8d0); m.Q(new V3(-20.9f, .95f, 7.55f), new V3(-18.7f, 1.0f, 7.5f), new V3(-18.7f, 2.5f, 7.6f), new V3(-20.9f, 2.5f, 7.6f), 0, 0, 1.2f, .9f, .8f);
            for (int i = 0; i < 4; i++) { float x = -17.6f + i * .42f, z = 7.2f + (i % 2) * .3f; m.Men(21, i == 1 ? 0xf0a040 : 0xd85040); m.Bou(new V3(x, Hama(x, z), z), new V3(x, Hama(x, z) + .36f, z), .17f, .14f, 7, true); } m.Men(10, 0xe0d8d0); m.Bou(new V3(-28.5f, Hama(-28.5f, 9.4f) + .1f, 9.4f), new V3(-26.4f, Hama(-26.4f, 9.9f) + .22f, 9.9f), .16f, .08f, 6, true); m.Bou(new V3(-27.5f, Hama(-27.5f, 9.6f) + .15f, 9.6f), new V3(-27.1f, Hama(-27.5f, 9.6f) + .7f, 9.3f), .07f, .03f, 5); Hako_(-22.6f, 4.0f, .8f, 26, 1); Hako_(-12.9f, 4.4f, .8f, 26, 2); Hako_(-4.7f, 7.3f, .9f, 26, 2); 
            for (int i = 0; i < 150; i++) { float x = R(-42, MX0 - 1), z = R(-4, 3.4f); Kusa(x, z, R(.7f, 1.4f), R() < .55f ? 38 : R() < .2f ? 30 : 13); } for (int i = 0; i < 60; i++) { float x = R(MX1 + 2.6f, 62), z = R(-4, 3.0f); Kusa(x, z, R(.7f, 1.3f), R() < .55f ? 38 : 13); } for (int i = 0; i < 26; i++) { float x = R(-40, -6), z = R(6, 10); m.Men(21, R() < .5f ? 0xfff0e0 : 0xf0c8b8); float y = Hama(x, z); m.Bou(new V3(x, y - .02f, z), new V3(x + .06f, y + .06f, z), .07f, .01f, 4); }
        }
        /// <summary>灯台守の塔：戦いの場の奥に立つ、消えない灯の大もと</summary>
        void Tou()
        {
            var m = ie; float x = 50.5f, z = 21, y = -.6f; m.Men(7, 0xd8d0d0); m.Bou(new V3(x, y - 1, z), new V3(x, y + 1.6f, z), 3.0f, 2.6f, 10, true); m.Men(11, 0xf0e4e0); m.Bou(new V3(x, y + 1.6f, z), new V3(x, y + 8.6f, z), 1.55f, 1.05f, 10); m.Men(21, 0xb83040); foreach (var h in new[] { 3.3f, 5.6f }) m.Bou(new V3(x, y + h, z), new V3(x, y + h + .8f, z), 1.43f - h * .045f + .03f, 1.38f - h * .045f + .0f, 10); m.Men(19); m.Bou(new V3(x, y + 8.6f, z), new V3(x, y + 8.9f, z), 1.6f, 1.7f, 10, true); for (int i = 0; i < 10; i++) { float a = i * .6283f; m.Bou(new V3(x + M.Cos(a) * 1.6f, y + 8.9f, z + M.Sin(a) * 1.6f), new V3(x + M.Cos(a) * 1.6f, y + 9.5f, z + M.Sin(a) * 1.6f), .04f, .04f, 4); } m.Men(21, 0xfff0c8, .95f, 4); m.Bou(new V3(x, y + 8.9f, z), new V3(x, y + 10.5f, z), .8f, .8f, 9); m.Men(19, 0xb0a8b0); for (int i = 0; i < 5; i++) { float a = i * 1.2566f + .3f; m.Bou(new V3(x + M.Cos(a) * .86f, y + 8.9f, z + M.Sin(a) * .86f), new V3(x + M.Cos(a) * .86f, y + 10.5f, z + M.Sin(a) * .86f), .07f, .07f, 4); } m.Men(21, 0xa02838); m.Bou(new V3(x, y + 10.5f, z), new V3(x, y + 11.6f, z), 1.3f, .1f, 10);
            akari.Add(new Akari { p = new V3(x - 1, y + 9.6f, z - 1.5f), r = 24, tuyo = 2.2f, rgb = 0xffe0a8, k = .02f, teikoku = true }); Tomosibi(37.6f, 7.2f, 3.3f);
        }
        void Iwamiti_()
        {
            // 塔の入口：石の段と、木の扉（いつもある）
            var m = ie; m.kage = .7f; for (int i = 0; i < 4; i++) { m.Men(7, 0xe8e0dc); m.Hako(49.55f, -.9f, 17.5f + i * .28f, 51.45f, .06f + (i + 1) * .235f, 19.6f, 23); } m.Men(11, 0xb8b0b0); m.Hako(49.75f, 1.0f, 19.35f, 51.25f, 3.15f, 20); m.Men(46, 0xffffff); m.Q(new V3(49.98f, 1.0f, 19.33f), new V3(51.02f, 1.0f, 19.33f), new V3(51.02f, 2.85f, 19.33f), new V3(49.98f, 2.85f, 19.33f), 0, 0, 1, 1); m.Men(19, 0xc0a868); m.Hako(49.7f, 3.15f, 19.2f, 51.3f, 3.3f, 20);
            // 石の道（引き潮の時だけ）
            m = iwa; m.kage = .8f; for (int i = 0; i < 5; i++) { float z = 15.1f + i * .5f, o = .14f * M.Sin(i * 2.3f); m.Men(7, i % 2 == 0 ? 0xd8dce0 : 0xc8ccd4); m.Hako(49.72f + o, -.7f, z, 51.28f + o, .06f - .02f * (i % 3), z + .46f, 23); } for (int i = 0; i < 9; i++) { float x = i % 2 == 0 ? 49.2f : 51.8f, z = 14.9f + i * .34f; m.Men(22, 0xa8b0c0); m.Bou(new V3(x + .1f * M.Sin(i * 3f), -.5f, z), new V3(x + .1f * M.Sin(i * 3f), .02f + .1f * M.Sin(i * 1.7f), z), .30f, .16f, 6, true); } m.Men(13, 0x80c090); for (int i = 0; i < 10; i++) m.Ita(49.3f + (i * 7 % 10) * .26f, -.1f, 15.0f + i * .27f, .34f, .22f, i * .7f, .2f);
        }
        void Matuki(float x, float z, float s)
        {
            var m = ie; float y = Takasa(x, z) - .1f; m.Men(10, 0xd8c8c0); V3 p = new V3(x, y, z); float kx = R(-.22f, .22f); var fusi = new V3[6]; for (int i = 0; i < 6; i++) { var q = p + new V3(kx * s + R(-.1f, .1f) * s, s * .95f, R(-.08f, .08f) * s); m.Bou(p, q, .20f * s * (1 - i * .13f), .20f * s * (1 - (i + 1) * .13f), 6); fusi[i] = p = q; kx += R(-.1f, .1f); }
            for (int i = 2; i < 6; i++) for (int j = 0; j < 3; j++) { float a = R(0, 6.28f), L = (i == 5 ? .5f : 1.5f - i * .13f) * s; var q = fusi[i] + new V3(M.Cos(a) * L, R(.1f, .5f) * s, M.Sin(a) * L * .6f); m.Men(10, 0xc8b8b0); if (i < 5) m.Bou(fusi[i], q, .07f * s, .03f * s, 4); for (int c = 0; c < 4; c++) { float w = R(1.3f, 2.0f) * s; int g = R() < .5f ? 0xffffff : 0xc8e0d0; m.Men(12, g); var o = q + new V3(R(-.5f, .5f), R(-.25f, .3f), R(-.3f, .3f)) * s; m.Ita(o.x, o.y - w * .28f, o.z, w, w * .62f, c * .8f + R(-.2f, .2f), .25f, 0, 1, 0, 1, .55f); } } K(x - .25f * s, z - .25f * s, x + .25f * s, z + .25f * s);
        }
        void Matu() { Matuki(-39.2f, 1.6f, 1.1f); Matuki(-35.6f, 1.0f, 1.0f); Matuki(-5.6f, 11.9f, 1.0f); Matuki(-37.5f, 13.0f, 1.25f); Matuki(57f, 7f, 1.3f); Matuki(35.6f, 12.4f, 1.15f); Matuki(14.6f, 11.6f, 1.0f); Matuki(24.3f, 11.9f, .9f); Matuki(34.4f, -.6f, 1.05f); }
    }
}

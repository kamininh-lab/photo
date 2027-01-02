// 夜の入り江の景色：空と岸、水、サンゴ、小魚、マンタに乗った咲
using System;
using System.Collections.Generic;

namespace Siomati
{
    public sealed class Umi
    {
        public float t, iki, asa, kurasa; readonly Sp sora = E.Get("sora"), sasa = E.Get("asa"), mizu = E.Get("mizu"), siroi = E.Get("siroi"), ikiru = E.Get("iki"); readonly Sp[] mm = E.Retu("mm", 8), my = E.Retu("my", 8), su = E.Retu("su", 5); readonly float[] hr = new float[240]; readonly Sp[,] sk = new Sp[3, 2];
        struct Uo { public int k; public float x, y, v, p, iri; } readonly List<Uo> uo = new List<Uo>();
        public const int OKU = 74;
        /// <summary>奥のサンゴの一か所だけ、色を返す。(X, Y) = まん中、k = 強さ</summary>
        public void Hitotu(float X, float Y, float k, float r = 34) { float ox = OX, yb = E.VH - 190 - OKU; for (int j = -12; j < 12; j++) for (int i = -12; i < 12; i++) { float dx = (i + .5f) * 4, dy = (j + .5f) * 4, a = M.C1(1.5f - M.Sqrt(dx * dx + dy * dy * .7f) / r * 1.5f) * k; if (a > 0) E.Cut(E.fg, ikiru, X + i * 4 - ox, Y + j * 4 - yb, 4, 4, X + i * 4, Y + j * 4, E.C(0xffffff, a)); } }
        public Umi() { for (int i = 0; i < hr.Length; i++) hr[i] = M.Fr(M.Sin(i * 91.7f + 3) * 4375.5f); for (int k = 0; k < 3; k++) for (int f = 0; f < 2; f++) sk[k, f] = E.Get("sk" + k + "_" + f); }
        float OX { get { return M.Floor(E.VW * .5f - 400); } }
        /// <summary>小魚を n ひきにする。ふえた魚は、画面のはしから入ってくる</summary>
        public void Kazu(int n) { while (uo.Count < n) { int i = uo.Count; bool m = (i & 1) == 0; uo.Add(new Uo { k = i % 5 == 0 ? 0 : 1 + i % 2, x = m ? -20 - hr[i] * 60 : E.VW + 20 + hr[i] * 60, y = hr[i * 3 + 7], v = (m ? 1 : -1) * (16 + hr[i * 2 + 1] * 20), p = hr[i + 50] * 6 }); } }
        public int Uokazu { get { return uo.Count; } }
        public void Susumu(float dt) { t += dt; for (int i = 0; i < uo.Count; i++) { var u = uo[i]; u.x += u.v * dt * (1 + .5f * M.Sin(t * .9f + u.p)); if (u.x > E.VW + 30 && u.v > 0) { u.v = -u.v; } if (u.x < -30 && u.v < 0) { u.v = -u.v; } uo[i] = u; } }

        /// <summary>うしろの景色。sui = 水面の高さ（0 より小さければ、ぜんぶ水の中）</summary>
        public void Kaku(float sui, float yoru = 1)
        {
            float ox = OX; sui = M.Floor(sui); E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x06122e));
            if (sui > 0) { float y0 = sui - 190; if (y0 > 0) { E.Hako(E.bg, 0, 0, E.VW, y0 + 1, asa > 0 ? E.Mix(0x080c24, 0x1f275b, asa) : E.C(0x080c24)); for (int i = 0; i < 60; i++) { float X = M.Floor(hr[i] * E.VW), Y = M.Floor(hr[i + 80] * y0); E.Hako(E.bg, X, Y, 1, 1, E.C(i % 9 == 0 ? 0xffffff : 0x8ca8d8, (1 - asa) * (.5f + .5f * M.Sin(t * 1.4f + i)))); } } E.D(E.bg, sora, ox, y0); if (asa > 0) E.D(E.bg, sasa, ox, y0, E.C(0xffffff, asa)); for (int i = 0; i < 26; i++) { float k = M.Sin(t * (1 + hr[i + 90]) + i * 2.3f); if (k > .55f && asa < .6f) { float X = M.Floor(hr[i + 100] * E.VW), Y = M.Floor(sui - 60 - hr[i + 130] * 120); if (Y > 0) E.Hako(E.bg, X, Y, 1, 1, E.C(0xffffff, (k - .55f) * 2)); } } }
            if (sui < 0 && E.VH > 560) E.X(E.bg, mizu, ox, -90, 1, (E.VH + 90) / 560f, 0, E.C(0xb4bcdc)); else E.D(E.bg, mizu, ox, sui < 0 ? Math.Max(sui, E.VH - 560) : sui, E.Mix(0xb4bcdc, 0xffffff, asa)); if (asa > 0 && sui > 0) { for (int i = 0; i < 9; i++) E.Hako(E.bg, 0, sui + i * 5, E.VW, 5, E.C(0xffa88c, asa * (.34f - i * .036f))); }
            for (int i = 0; i < 7; i++) { float q = M.Fr(hr[i + 20] + t * .012f), X = q * (E.VW + 160) - 60, a = .05f + .05f * M.Sin(t * .5f + i * 1.9f); if (a > 0) { float y = Math.Max(0, sui), L = (E.VH - y) * (.5f + .4f * hr[i + 30]); for (int j = 0; j < 3; j++) for (int z = 0; z < 6; z++) { float z0 = z / 6f, z1 = (z + 1) / 6f; E.Sen(E.bg, X + j * 5 + L * .32f * z0, y + L * z0, X + j * 5 + L * .32f * z1, y + L * z1, 9 + j * 5, E.C(0x6cd4e8, a * .5f * (1 - z0 * z0)), 120); } } }
            float yb = E.VH - 190; if (sui < 0) yb -= OKU; E.D(E.bg, siroi, ox, yb); if (iki > 0) E.D(E.bg, ikiru, ox, yb, E.C(0xffffff, iki));
            if (sui < 0) { E.Hako(E.bg, 0, yb + 190, E.VW, E.VH - yb - 190, E.C(0x081838)); float y2 = E.VH - 190 + 44, x2 = ox + 800; E.D(E.bg, siroi, x2, y2, E.C(0x7c8cbc), 0, 0, true); if (iki > 0) E.D(E.bg, ikiru, x2, y2, E.Mix(0x7c8cbc, 0xb0b4d4, iki) & 0xffffff | (uint)(255 * iki) << 24, 0, 0, true); }
            foreach (var u in uo) { float y = Math.Max(sui, 0) + 40 + u.y * (E.VH - Math.Max(sui, 0) - 90) + M.Sin(t * .8f + u.p) * 7; E.D(E.bg, sk[u.k, (int)(t * 6 + u.p) & 1], u.x, y, E.SIRO, 0, 0, u.v < 0); }
            // 水面のきらめき、海ほたる
            if (sui > 0) { E.Hako(E.bg, 0, sui, E.VW, 1, E.C(asa > .3f ? 0xffdcb4 : 0xa4f0f4, .9f)); for (int i = 0; i < 46; i++) { float d = hr[i + 40]; d *= d; float X = M.Fr(hr[i + 10] + t * (.004f + .006f * hr[i]) * (i % 2 == 0 ? 1 : -1)) * (E.VW + 40) - 20, a = M.Sin(t * (1 + hr[i + 60]) + i); if (a > 0) E.Hako(E.bg, M.Floor(X), M.Floor(sui + 2 + d * 20), 4 + d * 14, 1, E.C(asa > .3f ? 0xffe8c8 : 0xc4fbff, a * (.75f - d * .4f))); } }
            for (int i = 0; i < 34; i++) { float X = M.Fr(hr[i + 100] + t * .003f * (1 + hr[i])) * E.VW, y0 = Math.Max(0, sui) + 14, Y = y0 + M.Fr(hr[i + 140] - t * .008f * (1 + hr[i + 3])) * (E.VH - y0), a = M.Sin(t * 1.3f * (.6f + hr[i + 9]) + i * 1.7f); if (a > .2f) E.Hako(E.bg, M.Floor(X), M.Floor(Y), 1, 1, E.C(0x9cf8ff, a * .8f * (1 - asa)), 160); }
            float k_ = 1 - kurasa; E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x000000, asa > 0 ? 0x8a8688 : 0x7c8088, k_)); if (iki > 0) Tubu.Akari(E.hikari, E.VW * .5f, E.VH, E.VW * .55f, E.C(0x50506c, iki * .7f * k_));
        }
        /// <summary>咲を乗せたマンタ（ななめ前から）。(x, y) = 水面のまん中。te = 手をのばしている</summary>
        public void Noru(Kami k, float x, float y, bool te, float hikari = 1)
        {
            float u = M.Floor(M.Sin(t * 1.5f) * 2 + .5f); int f = (int)(t * 5) & 7; Tubu.Akari(E.hikari, x, y, 92, E.C(0x2c6c8c, .6f * hikari)); E.D(k, mm[f], x, y + u); for (int i = 0; i < 5; i++) { float q = M.Fr(t * .5f + i * .2f); E.Hako(k, M.Floor(x - 92 + i * 44 + M.Sin(i * 3) * 9), y + 15 + (i % 2) * 2, 16 * (1 - q) + 3, 1, E.C(0xd4fcff, .8f * (1 - q))); }
            int s = te ? 4 : M.Fr(t * .27f) > .955f ? 2 : ((int)(t * 1.6f) & 1); E.D(k, su[s], x, y - 11 + u);
        }
        /// <summary>横へ泳ぐマンタ。noru = 咲も乗っている</summary>
        public void Oyogu(Kami k, float x, float y, bool noru, bool flip = false, float a = 1) { int f = (int)(t * 7) & 7; if (noru) { E.D(k, my[f], x, y, E.C(0xffffff, a), 0, 0, flip); E.D(k, su[(int)(t * 1.6f) & 1], x + (flip ? -2 : 2), y - 12, E.C(0xffffff, a), 0, 0, flip); } else E.D(k, my[f], x, y, E.C(0xffffff, a), 0, 0, flip); }
    }
}

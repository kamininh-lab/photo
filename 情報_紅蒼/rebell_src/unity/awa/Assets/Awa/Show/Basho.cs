// 場所の背景：おばあちゃんの庭、ガジュマルの根、住用の川ぐち、帝国の荷あげ場、朝の縁側、機屋。月、雲、明かり、生き物、赤い目
using System;
using System.Collections.Generic;

namespace Awa
{
    /// <summary>赤い目ひとつ（二つで一組）</summary>
    public sealed class Me
    {
        public float x, y, aki, mab = 2; public string kao = "itazura"; public bool hiraku; public float okure; public int kumi;
        public void Susumu(float dt) { if (okure > 0) { okure -= dt; return; } aki = M.Clamp(aki + (hiraku ? dt * 6 : -dt * 7), 0, 1); if ((mab -= dt) < -.12f) mab = M.R(1.4f, 4.2f); }
        public void Kaku(float ox, float oy, float t) { if (aki <= .02f) return; string k = aki < .45f ? "hoso" : aki < .7f ? "nemui" : mab < 0 && kao != "niko" ? "hoso" : kao; float Y = y + oy + (kao == "niko" ? M.Sin(t * 5 + x) * 1.2f : 0); Tubu.Akari(E.fg, x + ox, Y, 26, E.C(0xd8242a, .42f * aki)); E.D(E.Get("me_" + k), x + ox, Y, E.SIRO, 40); Tubu.Akari(E.hikari, x + ox, Y, 46, E.C(0x9a1c20, .8f * aki)); }
    }

    public sealed class Basho
    {
        public readonly string na; public float t, cam, aka, kurai, awa; public readonly List<Me> me = new List<Me>(); public int kase;        // kase = 干し竿にかけた糸の数
        public float ake;       // 夜明けの進み（荷あげ場と縁側）。0 = 暗い、1 = 日の出
        public float mawari = 1, makiK;       // 荷あげ場の巻き胴の、回る速さと、いまの角度
        /// <summary>縦の画面で、台が daiY から下をふさぐ時の置き方（上に遠くの景色、下に足もと）。soko = 絵の底を、画面の底からどれだけ上げるか</summary>
        public bool dai; public float daiY, soko, ageru;       // ageru = 横の画面で、背景をどれだけ持ち上げるか
        readonly Sp sky, kumo, yama, niwa, ue, mae, tuki, sita; readonly Sp[] maki; struct Hotaru { public float x, y, s, p; } readonly Hotaru[] ho = new Hotaru[14]; struct Hosi { public float x, y, s, p; } readonly Hosi[] hosi = new Hosi[26]; float nagT = 6, nagX, nagY;
        // 赤い目の場所（背景の絵の中）。はじめの 4 つが左の組、あとが右の組。U = 横の画面、T = 縦の画面
        static readonly Dictionary<string, float[][]> ME = new Dictionary<string, float[][]>
        {
            ["gaju"] = new[] { new float[] { 150, 152, 208, 94, 604, 690, 528, 672 }, new float[] { 103, 167, 247, 263, 30, 46, 25, 151 }, new float[] { 150, 152, 208, 94, 236, 104, 190, 250 }, new float[] { 103, 167, 247, 263, 48, 24, -46, -86 } },
            ["mizu"] = new[] { new float[] { 120, 214, 96, 236, 704, 748, 690, 768 }, new float[] { 62, 96, 120, 36, 66, 98, 126, 40 }, new float[] { 178, 236, 214, 300, 420, 452, 398, 470 }, new float[] { 60, 36, 98, 74, 156, 150, 60, 80 } },
            ["fune"] = new[] { new float[] { 62, 121, 92, 30, 590, 654, 706, 622 }, new float[] { 180, 207, 200, 214, 27, 27, 27, 90 }, new float[] { 300, 372, 442, 520, 584, 330, 412, 556 }, new float[] { 27, 27, 27, 27, 90, -34, -58, -30 } }
        };
        readonly float[][] mb; bool tate0; readonly float ox0;

        public Basho(string na)
        {
            this.na = na; string k = na == "niwa" ? "n_" : na == "gaju" ? "g_" : na == "mizu" ? "m_" : na == "fune" ? "f_" : na == "hata" ? "h_" : "a_"; bool ie = na == "asa" || na == "hata"; sky = E.Get(na == "fune" || ie ? "f_sky" : "n_sky"); if (na == "niwa" || na == "mizu") kumo = E.Get("n_kumo");
            if (!ie) { yama = E.Get(na == "gaju" ? "g_oku" : k + "yama"); mae = E.Get(k + "mae"); } niwa = E.Get(na == "gaju" ? "g_mori" : k + "niwa"); ue = na == "gaju" ? E.Get("g_ue") : ie ? E.Get("a_ue") : null; tuki = E.Get("tsuki27"); sita = E.Get(ie ? "a_sita" : k + "sita"); if (na == "fune") maki = E.Retu("maki", 6);
            ox0 = na == "niwa" ? -36 : na == "gaju" ? -64 : na == "mizu" ? -150 : na == "fune" ? -250 : na == "hata" ? -56 : -84; if (na == "niwa") { yaX = yaGX = M.R(40, 200); usT = 1e9f; } if (na != "niwa" && na != "gaju") usT = 1e9f; tate0 = E.VW <= E.VH;
            for (int i = 0; i < ho.Length; i++) ho[i] = new Hotaru { x = M.R(40, 760), y = M.R(na == "gaju" ? 150 : 230, 330), s = M.R(.5f, 1.2f), p = M.R() * 40 }; for (int i = 0; i < hosi.Length; i++) hosi[i] = new Hosi { x = M.R(0, 800), y = M.R(-380, na == "fune" || ie ? -60 : 96), s = M.R(.6f, 2.4f), p = M.R() * 9 };
            if (ME.TryGetValue(na, out mb)) for (int i = 0; i < 8; i++) me.Add(new Me { kumi = i < 4 ? 0 : 1, x = mb[tate0 ? 2 : 0][i], y = mb[tate0 ? 3 : 1][i] });
        }
        bool Tate { get { return E.VW <= E.VH; } }
        bool Wakeru { get { return dai && Tate && E.VW < 420; } }
        /// <summary>背景の左上が、画面のどこに来るか</summary>
        public float OX { get { return !Tate ? M.Floor((E.VW - 800) * .5f) : M.Clamp(ox0 + M.Floor((E.VW - 360) * .5f), E.VW - 800, 0); } }
        public float OY { get { return !Tate ? M.Floor((E.VH - 360) * .5f) - ageru : Wakeru ? daiY - 236 : E.VH - 360 - soko; } }
        /// <summary>足もとの絵の、上のはし</summary>
        public float SY { get { return Tate ? E.VH - 360 - (dai ? 0 : soko) : OY; } }
        public float MeX(int i) { return me[i].x + OX; } public float MeY(int i) { return me[i].y + (Wakeru && me[i].y > 236 ? SY : OY); }

        /// <summary>目をひらく・とじる。kazu = いくつまで、kumi = 0 左の組、1 右の組、-1 ぜんぶ</summary>
        public void Mehiraku(bool on, string kao = "itazura", int kazu = 99, int kumi = -1) { int i = 0; foreach (var m in me) { if (kumi >= 0 && m.kumi != kumi) continue; bool h = on && i < kazu; if (h != m.hiraku) m.okure = i * .09f; m.hiraku = h; if (on) m.kao = kao; i++; } }

        public void Susumu(float dt) { t += dt; makiK += dt * mawari * 2.2f; if ((nagT -= dt) < -.7f) { nagT = M.R(9, 22); nagX = M.R(.25f, .95f); nagY = M.R(.05f, .5f); } for (int i = 0; i < ho.Length; i++) { float a = M.Mura(t * .35f * ho[i].s + ho[i].p) * 12.6f; ho[i].x += M.Cos(a) * 11 * dt; ho[i].y += M.Sin(a) * 7 * dt; if (ho[i].x < 0) ho[i].x += 800; if (ho[i].x > 800) ho[i].x -= 800; ho[i].y = M.Clamp(ho[i].y, na == "gaju" ? 130 : 214, 344); } foreach (var m in me) m.Susumu(dt); if (na == "niwa") YamoriUgoku(dt); else if (na == "gaju") UsagiUgoku(dt); else if (na == "mizu") HazeUgoku(dt); }

        /// <summary>背景の 1 枚。ji = 地面のある絵（縦の画面で、台の下にも足もとを出す）</summary>
        void Sou(Sp s, float par, float ex = 0, bool ji = true)
        {
            float ox = OX - M.Floor(cam * par) + ex, oy = OY; if (!Wakeru) { E.D(E.bg, s, ox, oy); if (s == niwa && E.VH > oy + 360) E.D(E.bg, sita, ox, oy + 360); return; }
            E.D(E.bg, s, na == "niwa" ? ex - 252 : ox, oy); float sh = Math.Min(310, E.VH - daiY - 60); if (ji) E.CutE(E.bg, s, 0, 360 - sh, 800, sh, ox, E.VH - sh);
        }
        /// <summary>背景の中に、小さな絵を置く。(x, y) は背景の絵の中の場所</summary>
        void Oku(Sp s, float x, float y) { float ox = OX - M.Floor(cam); E.D(E.bg, s, ox + x, OY + y); if (Wakeru) { float sh = Math.Min(310, E.VH - daiY - 60), ue2 = 360 - sh; E.CutE(E.bg, s, -s.ax, Math.Max(-s.ay, ue2 - y), s.w, s.h, ox + x - s.ax, SY + y + Math.Max(-s.ay, ue2 - y)); } }

        public void Kaku()
        {
            bool n = na == "niwa", g = na == "gaju", mz = na == "mizu", f = na == "fune", ie = na == "asa" || na == "hata", tate = Tate, wake = Wakeru; float ox = OX, oy = OY, sy = SY; E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(0x080818)); E.D(E.bg, sky, ox - M.Floor(cam * .1f), oy);
            // またたく星と、ときどき流れる星
            for (int i = 0; i < hosi.Length; i++) { float b = M.C1(M.Sin(t * hosi[i].s + hosi[i].p) * 1.5f - .3f) * (ie || f ? 1 - ake : 1); if (b <= 0) continue; float x = M.Floor(ox + hosi[i].x), y = M.Floor(oy + hosi[i].y); E.Hako(E.bg, x, y, 1, 1, E.C(0xfff6e0, b)); if (b > .7f && (i & 3) == 0) { E.Hako(E.bg, x - 1, y, 3, 1, E.C(0xcfe2ff, .5f)); E.Hako(E.bg, x, y - 1, 1, 3, E.C(0xcfe2ff, .5f)); } }
            if ((f || ie) && ake > .05f) AkeSora(oy + (f ? 236 : 316), f ? .6f : 1);
            if (nagT < 0 && (n || mz)) { float k = -nagT / .7f, top = tate ? oy + 60 : 90, x = E.VW * nagX - k * 120, y = top * nagY + k * 54; for (int i = 0; i < 9; i++) { float q = i * .1f; if (k - q * .5f < 0) break; E.Sen(E.bg, x + i * 6, y - i * 2.7f, x + i * 6 + 6, y - i * 2.7f - 2.7f, i < 3 ? 1.6f : 1, E.C(0xf4f0ff, (1 - i / 9f) * M.Sin(k * M.PI))); } }
            float mx = 0; if (n || mz) { mx = !tate ? ox + (n ? 622 : 613) - cam * .12f : wake ? (n ? 100 : E.VW - 70) : M.Floor(E.VW * .77f); float my = !tate ? oy + (n ? 33 : 49) : wake ? Math.Max(oy + 16, 106) : oy - 34; E.D(E.bg, tuki, mx, my); Tubu.Akari(E.fg, mx, my, 74, E.C(0xc02a2a, .16f)); Sou(kumo, .18f, M.Floor(M.Sin(t * .035f) * 22), false); }
            if (yama != null) Sou(yama, n ? .4f : g ? .1f : .3f); if (mz) Minamo(ox - cam * .3f, oy, mx, 234, 306, 44); if (f) { Minamo(ox - cam * .3f, oy, ox + 610, 237, 260, 20); int k = ((int)makiK % 6 + 6) % 6; Oku(maki[k], 330, 196); Oku(maki[(k + 3) % 6], 470, 196); }
            Sou(niwa, 1); if (ue != null && oy > (g ? -30 : -2)) E.D(E.bg, ue, ox - M.Floor(cam), oy);
            if (n && !wake) for (int i = 0; i < kase; i++) E.D(E.bg, E.Get("kase" + i % 5), ox + 58 + i * 23 - cam, oy + 171);
            if (n) NiwaIkimono(ox - cam, sy); else if (g) UsagiKaku(ox - cam, sy); else if (mz) KawaIkimono(ox - cam, sy); else if (f) Tomosibi(ox - cam, oy);
            // 明るさ：.5 が、元の絵のまま。目がひらくと、赤く沈む
            float yu = .92f + .08f * M.Mura(t * 3.1f); int moto = n ? E3(.47f, .47f, .52f) : g ? E3(.46f, .46f, .53f) : mz ? E3(.47f, .50f, .54f) : 0; uint am; if (f || ie) am = E.Mix(f ? E3(.38f, .38f, .48f) : E3(.40f, .39f, .48f), E3(.56f, .53f, .50f), ake); else am = E.C(moto); if (aka > 0) am = E.Mix(f || ie ? E3(.40f, .39f, .48f) : moto, E3(.50f, .26f, .36f), aka); E.Hako(E.hikari, 0, 0, E.VW, E.VH, am); if (kurai > 0) E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x000008, kurai));
            if (n) { float hx = ox + 122 - cam, hy = sy + 216; Tubu.Akari(E.hikari, hx, hy, 150, E.C(0x8a5a22, .85f * yu * (1 - kurai))); Tubu.Akari(E.hikari, hx + 60, hy + 70, 120, E.C(0x5c3a18, .8f * yu * (1 - kurai))); Tubu.Akari(E.fg, hx, hy - 6, 118, E.C(0xffa040, .085f * yu)); }
            else if (g) Tubu.Akari(E.hikari, ox + 400 - cam, oy + 110, 170, E.C(0x5a2a70, .55f * (1 - aka))); else if (mz) Tubu.Akari(E.hikari, mx, oy + 262, 120, E.C(0x5a2a40, .5f * (1 - aka) * (1 - kurai))); else if (f) { Tubu.Akari(E.hikari, ox + 610 - cam, oy + 220, 210, E.C(0x6a3a28, (.35f + .5f * ake) * (1 - kurai))); foreach (int X in new[] { 76, 726 }) Tubu.Akari(E.hikari, ox + X - cam * 1.5f, E.VH - 61, 60, E.C(0x70205a, .7f * yu)); }
            if (n || g || mz) for (int i = 0; i < ho.Length; i++) { float b = M.C1(M.Sin(t * 1.3f * ho[i].s + ho[i].p) * 1.6f); if (b <= 0) continue; float x = ox + ho[i].x - cam, y = sy + ho[i].y; Tubu.Akari(E.fg, x, y, 9, E.C(0xa8e848, .5f * b)); E.Hako(M.Floor(x), M.Floor(y), 1, 1, E.C(0xf4ffb0, b)); Tubu.Akari(E.hikari, x, y, 30, E.C(0x486818, .7f * b)); }
            if (tate0 != Tate) { tate0 = Tate; for (int i = 0; i < me.Count; i++) { me[i].x = mb[tate0 ? 2 : 0][i]; me[i].y = mb[tate0 ? 3 : 1][i]; } }        // 画面の向きが変わった
            for (int i = 0; i < me.Count; i++) me[i].Kaku(ox - cam, MeY(i) - me[i].y, t);
        }
        /// <summary>夜明けの空。地平から、だんだんに明るむ（下の絵の雲は、そのまま透けて見える）</summary>
        void AkeSora(float ty, float ko)
        {
            float a = M.C1(ake) * ko; for (int i = 0; i * 6 < ty; i++) { float y = i * 6, k = M.C1((ty - y) / 620); uint c = k < .22f ? E.Mix(0xe08a48, 0xb0506a, k / .22f) : k < .55f ? E.Mix(0xb0506a, 0x4a3a78, (k - .22f) / .33f) : E.Mix(0x4a3a78, 0x1a2a62, (k - .55f) / .45f); E.Hako(E.bg, 0, y, E.VW, Math.Min(6, ty - y), c & 0xffffff | (uint)(255 * a) << 24, 255); }
        }
        /// <summary>水のきらめき。月（朝日）の下では、その色の道になる</summary>
        void Minamo(float ox, float oy, float mx, float y0, float y1, int n)
        {
            bool mz = na == "mizu"; for (int i = 0; i < n; i++)
            {
                float s = t * (.5f + (i * 37 % 11) * .06f) + i * .731f, k = M.Fr(s), sd = M.Floor(s) * 7.13f + i * 3.7f, u = M.Fr(M.Sin(sd) * 437.5f), v = M.Fr(M.Sin(sd * 1.7f + 2) * 911.3f), a = M.Sin(k * M.PI); bool miti = i % 3 == 0; float y = M.Floor(oy + M.Lerp(y0, y1, v * v * .4f + v * .6f)), hiro = 8 + (y - oy - y0) * .55f, x = miti ? mx + (u - .5f) * 2 * hiro : ox + u * 800; float w = M.Floor(2 + (y - oy - y0) * .09f + (i % 4)); x += M.Sin(t * .8f + i) * 2; if (Wakeru && y > daiY + 8) y += SY - OY;
                E.Hako(E.bg, M.Floor(x - w * .5f), y, w, 1, E.C(miti ? mz ? 0xff9a6a : 0xffe2a8 : mz ? 0x9fd0e8 : 0xd890a8, a * (miti ? .85f : .5f)));
            }
        }
        // ---- 生き物：障子のヤモリ、灯りに寄る蛾、森のアマミノクロウサギ ----
        float yaX, yaY = 204, yaGX, yaGY = 204, yaT = 1.5f, yaA; int yaMuki; float usX, usT = 3.5f, usH, usM, hzT = 2, hzX = 420, hzH; int hzM = 1; int usMuki = 1, usDan; bool usMita; public float usaY = 331;
        /// <summary>とまって、さっと走って、また とまる</summary>
        void YamoriUgoku(float dt)
        {
            if (yaT > 0) { if ((yaT -= dt) <= 0) { bool yoko = M.R() < .55f; yaGX = yoko ? M.R(32, 208) : yaX; yaGY = yoko ? yaY : M.R(184, 234); } return; }
            float ex = yaGX - yaX, ey = yaGY - yaY, v = 52 * dt; yaA += dt; yaMuki = M.Abs(ex) > M.Abs(ey) ? ex < 0 ? 0 : 1 : ey < 0 ? 2 : 3; if (M.Abs(ex) + M.Abs(ey) <= v || M.R() < dt * .9f) { yaT = M.R(.5f, 4.5f); return; } if (yaMuki < 2) yaX += ex < 0 ? -v : v; else yaY += ey < 0 ? -v : v;
        }
        void NiwaIkimono(float ox, float oy)
        {
            int k = yaT > 0 ? yaT < .35f ? 1 : 0 : (int)(yaA * 15) & 3; E.X(E.bg, E.Get("yamori" + k), M.Floor(ox + yaX) + .5f, M.Floor(oy + yaY) + .5f, 1, 1, yaMuki == 0 ? 0 : yaMuki == 1 ? M.PI : yaMuki == 2 ? M.PI * .5f : -M.PI * .5f);
            for (int i = 0; i < 3; i++) E.D(E.bg, E.Get("ga" + ((int)(t * 17 + i * 1.4f) % 3)), ox + 146 + 46 * M.Sin(t * (.8f + .21f * i) + i * 2.1f) + 9 * M.Sin(t * 3.3f + i), oy + 200 + 20 * M.Sin(t * (1.2f + .17f * i) + i) + 5 * M.Sin(t * 5.1f + i * 3));
        }
        /// <summary>トビハゼ：じっとして、まばたきして、ぴょん、ぴょんと はねる</summary>
        void HazeUgoku(float dt) { if (hzH > 0) { hzX += hzM * dt * 58; hzH -= dt * 2.6f; if (hzH <= 0) hzT = M.R() < .55f ? .12f : M.R(1.5f, 5); return; } if ((hzT -= dt) > 0) return; if (hzX < 300) hzM = 1; else if (hzX > 540) hzM = -1; else if (M.R() < .25f) hzM = -hzM; hzH = 1; }
        /// <summary>川ぐちの生き物：はさみをふるシオマネキと、トビハゼ</summary>
        void KawaIkimono(float ox, float oy)
        {
            for (int i = 0; i < 4; i++) { float s = t * (.9f + i * .13f) + i * 2.3f, f = M.Fr(s / 3.4f); int k = f < .42f ? (int)(f / .42f * 12) % 4 : 0; float[] X = { 268, 356, 604, 118 }, Y = { 343, 354, 346, 352 }; float x = ox + X[i] + M.Floor(M.Sin(t * .22f + i * 1.9f) * 9), y = oy + Y[i]; E.Hako(E.bg, x - 8, y - 1, 16, 2, E.C(0x05040f, .4f)); E.D(E.bg, E.Get("kani" + k), x, y, E.SIRO, 0, 0, i == 2); }
            float h = hzH > 0 ? M.Sin(hzH * M.PI) * 13 : 0, hy = oy + 339 + M.Sin(hzX * .05f) * 4; int hk = hzH > .8f ? 1 : hzH > 0 ? 2 : M.Fr(t * .37f) > .95f ? 3 : 0; E.Hako(E.bg, ox + hzX - 9, hy - 1, 18, 2, E.C(0x05040f, .4f)); E.D(E.bg, E.Get("haze" + hk), ox + hzX, hy - h, E.SIRO, 0, 0, hzM < 0);
        }
        /// <summary>荷あげ場の灯：梁を流れる桃色の灯と、沖の船のまたたき</summary>
        void Tomosibi(float ox, float oy)
        {
            for (int i = 0; i < 8; i++) { float x = 206 + M.Fr(t * .11f + i * .125f) * 590; E.Hako(E.bg, ox + x, oy + 59, 7, 1, E.C(0xffb4e0)); E.Hako(E.bg, ox + x - 6, oy + 59, 6, 1, E.C(0xff6cc0, .6f)); }
            for (int i = 0; i < 4; i++) if (M.Fr(t * .5f + i * .27f) < .16f) E.Hako(E.bg, ox + new[] { 359, 410, 458, 501 }[i], oy + new[] { 210, 212, 215, 217 }[i], 1, 1, E.C(0xffd0f0));
            for (int i = 0; i < 12; i++) if (M.Fr(t * .34f - i * .083f) < .2f) E.Hako(E.bg, ox + 256 + i * 46 - 2, oy + 290, 4, 2, E.C(0xff6cc0, .8f));
        }
        /// <summary>草むらから出て、はねて、とちゅうで耳をたてて、また草むらへ。目がひらくと、逃げ足になる</summary>
        void UsagiUgoku(float dt)
        {
            bool nige = aka > .3f; if (usDan == 0) { if ((usT -= dt) <= 0) { usDan = 1; usMuki = M.R() < .5f ? 1 : -1; usX = usMuki > 0 ? -OX - 24 : E.VW - OX + 24; usH = 0; usM = M.R(.12f, .42f); usMita = false; } return; }
            if (usDan == 2) { if ((usT -= dt) <= 0 || nige) { usDan = 1; usH = 0; } return; }
            usH += dt * (nige ? 3.5f : 2.4f); if (usH < .72f) usX += usMuki * dt * (nige ? 130 : 84); if (usH < 1) return; usH = 0; float x = (usX + OX) / E.VW; if (!usMita && !nige && (usMuki > 0 ? x > usM : x < 1 - usM)) { usDan = 2; usT = M.R(1.4f, 2.8f); usMita = true; } else if (x < -.05f || x > 1.05f) { usDan = 0; usT = M.R(8, 18); }
        }
        void UsagiKaku(float ox, float oy)
        {
            if (usDan == 0) return; float x = M.Floor(ox + usX), y = M.Floor(oy + usaY), h = usDan == 1 && usH < .72f ? M.Sin(usH / .72f * M.PI) * 7 : 0; int k = usDan == 2 ? usT > .4f ? 4 : 0 : usH < .12f ? 1 : usH < .56f ? 2 : usH < .74f ? 3 : 0; E.Hako(E.bg, x - 10, y - 1, 20, 2, E.C(0x05040f, .45f)); E.D(E.bg, E.Get("usagi" + k), x, y - h, E.SIRO, 0, 26, usMuki < 0);
        }
        /// <summary>いちばん手前の葉</summary>
        public void Mae() { if (mae != null) E.D(E.bg, mae, OX - M.Floor(cam * 1.5f) + (na == "fune" ? 0 : M.Floor(M.Sin(t * .8f) * 1.4f + .5f)), E.VH - 360); }
        static int E3(float r, float g, float b) { return (int)(r * 255) << 16 | (int)(g * 255) << 8 | (int)(b * 255); }
    }
}

// 結び。夜明けの浜。ひまりの写真に、ひまりが一枚もいない
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public sealed class Musubi : Hanasi
    {
        public static readonly Ku[] HON = {
            new Ku("", "", "ake"),
            new Ku("h_relief", "……みんな、海へ。"),
            new Ku("l_relief", "三日の 調べが、\n一日ぶん 消えたわ。", "ando"),
            new Ku("h_smile", "でも、撮れました。"),
            new Ku("l_normal", "……見せて。", "miseru"),
            new Ku("", "", "mekuru"),
            new Ku("l_normal", "カメ。海。塔。……私。"),
            new Ku("l_shy", "私。……また、私。", "mekuru2"),
            new Ku("l_sad", "……ひまり。", "tojiru"),
            new Ku("l_normal", "あなたが、一枚も いない。"),
            new Ku("h_shy", "私は、撮る ほうなので。", "tere"),
            new Ku("", "", "ma"),
            new Ku("l_resolve", "貸しなさい。", "kasu"),
            new Ku("h_surprise", "えっ。あの、ピントは\nそこの、輪を……。", "odoroku"),
            new Ku("l_smile", "待つんでしょう？\nいい瞬間は。", "kamaeru"),
            new Ku("", "", "toru") };
        float sasT = -1, hakuT = 9, meT = -1, ev; bool kaeru; int mai; public Musubi() { hon = HON; }
        public override void Hajime() { app.pg.Kyoku("musubi", 0); hm.waki = 300; hm.umi = 1; hm.tou = 0; h.x = HX(300); l.x = HX(372); l.flip = true; h.flip = true; h.Fudan("matu"); l.Fudan("matu"); h.Do("sagasu", 0); for (int q = 0; q < 5; q++) hm.Aruku(HX(210 + q * 22), JY + 10 + q % 3 * 4, q * .1f); Tugi(); }
        public override void Kawaru(float w0, float h0) { h.x = HX(300); l.x = HX(372); hm.ko.Clear(); }
        protected override float Ma { get { return ku.ev == "ake" ? 5.5f : ku.ev == "mekuru" ? 3.4f : ku.ev == "toru" ? 9.5f : 2.4f; } } protected override bool Matu { get { return false; } } protected override float Mate { get { return ku.ev == "toru" ? 5.2f : ku.ev == "ake" ? 2.4f : .6f; } }
        protected override void Koto(string e)
        {
            var pg = app.pg; ev = 0; switch (e)
            {
                case "ake": kaeru = true; pg.Oto("nami", 0, .7f, -.4f, 0); break; case "ando": l.Do("ando", 0); h.flip = false; h.Do("miru", 0); break; case "miseru": l.x = HX(352); l.Do("aisatu", 1); h.Do("miru", 0); break; case "mekuru": meT = 0; mai = 0; break; case "mekuru2": mai = 4; meT = 0; break; case "tojiru": meT = -1; l.Do("matu", 0); pg.Kyoku("musubi", 1); break;
                case "tere": h.Do("tere", 0); break; case "ma": h.Do("matu", 0); break; case "kasu": l.Do("aisatu", 0); pg.Oto("oku", 0, .7f, 0, 0); break; case "odoroku": h.Do("odoroki", 0); break; case "kamaeru": l.Do("tanmatu", 0); h.Do("tere", 0); break; case "toru": sasT = 0; mado = false; break;
            }
        }
        protected override void Ugoku(float dt)
        {
            ev += dt; hakuT += dt; if (kaeru) hm.asa = M.C1(hm.asa + dt / 7f); if (M.R() < dt * .7f && hm.asa > .4f) tb.Hana(M.R(E.VW * .5f, E.VW), M.R(20, 120)); if (meT >= 0) { float m = meT; meT += dt; if ((int)(m / .8f) != (int)(meT / .8f) && mai + (int)(meT / .8f) < (mai >= 4 ? 7 : 4) || m == 0) app.pg.Oto("mekuru", 0, .7f, 0, 0); }
            if (sasT >= 0) { float m = sasT; sasT += dt; if (m < 1.3f && sasT >= 1.3f) { hakuT = 0; app.pg.Oto("shutter", 0, 1, 0, 0); app.pg.Kyoku("musubi", 2); } }
        }
        protected override void Owaru() { app.Musunda(); app.Dai(); app.Oeru(); }

        /// <summary>写真の中の景色。0 カメ、1 海、2 塔、3〜6 レオナ</summary>
        void Syasin(int n, float x, float y)
        {
            E.Hako(x - 2, y - 2, 112, 92, E.C(0x0b0a24)); E.Hako(x, y, 108, 88, E.C(0xf8f4ea)); float X = x + 6, Y = y + 6; var s = E.Get("y_hama"); int[] px = { 300, 190, 752, 420, 560, 480, 620 }, py = { 700, 470, 455, 640, 560, 660, 600 }; E.Cut(E.fg, s, px[n], py[n], 96, 68, X, Y); if (n == 0) { E.D(E.Get("kamo1"), X + 52, Y + 42); E.D(E.Get("kamo3"), X + 74, Y + 48); E.D(E.Get("kame0"), X + 26, Y + 40); }
            if (n >= 3) { int[] k = { 83, 50, 43, 30 }; var q = E.Get("l" + k[n - 3]); float a = q.ax, b = q.ay, cy = n == 5 ? 66 : 80, cx0 = 48 + (n == 4 ? 14 : 0); float sx0 = Math.Max(0, a - cx0), sy0 = Math.Max(0, b - cy), sw = Math.Min(q.w - sx0, 96 - Math.Max(0, cx0 - a)), sh = Math.Min(q.h - sy0, 68 - Math.Max(0, cy - b)); E.Cut(E.fg, q, sx0, sy0, sw, sh, X + Math.Max(0, cx0 - a), Y + Math.Max(0, cy - b)); }
        }
        public override void Kaku()
        {
            float jy = JY; hm.Kaku(); float x = HX(478); E.D(E.Get("su"), x, jy + 8); E.D(E.Get("medama"), x + 30, jy + 6); hm.KoKaku(false); l.Kaku(); h.Kaku(); hm.KoKaku(); tb.Kaku(); hm.Mae();
            if (meT >= 0) { int z = mai >= 4 ? 7 : 4, k = Math.Min(z - 1, mai + (int)(meT / .8f)); float c = E.VW * .5f - 54, y = Hama.Tate ? E.VH * .24f : 60; for (int j = Math.Max(0, k - 2); j <= k; j++) { float u = j == k ? M.Out(M.C1((meT - (k - mai) * .8f) / .25f)) : 1, d = j - k; Syasin(j, c + d * 16 + (1 - u) * 90, y + d * -7 - (1 - u) * 20); } }
            if (sasT >= 1.3f)
            {
                float u = sasT - 1.3f; E.Hako(0, 0, E.VW, E.VH, E.C(0x140e14, .55f * M.C1(u / 1.2f))); float w = 178 + 20, hh = 132 + 34, c = E.VW * .5f, y = M.Floor(E.VH * .5f - (Hama.Tate ? 30 : 8) + M.Sin(u * .5f) * 2); E.Hako(c - w * .5f - 1, y - hh * .5f + 2, w + 2, hh + 2, E.C(0x05060f, .5f)); E.Hako(c - w * .5f, y - hh * .5f, w, hh, E.C(0xfffaf0)); E.D(E.Get("shashin"), c, y - 7, E.SIRO); float g = M.C1(1 - u / 3.2f); E.Hako(c - 89, y - 73, 178, 132, E.C(0xfff8ec, g * .95f));
            }
            if (hakuT < 1.2f) E.Hako(0, 0, E.VW, E.VH, E.C(0xffffff, 1 - hakuT / 1.2f)); if (sasT < 0) KatariKaku(); else if (sasT > 7.4f) E.Hako(0, 0, E.VW, E.VH, E.C(0x0a0e2a, M.C1((sasT - 7.6f) / 1.8f)));
        }
    }
}

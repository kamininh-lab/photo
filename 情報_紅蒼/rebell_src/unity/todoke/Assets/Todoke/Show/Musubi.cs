// 結び。夜明け。自分の家の戸口に、花がひとつ
using System;

namespace Todoke
{
    public sealed class Musubi : Hanasi
    {
        public static readonly Ku[] HON = {
            new Ku("", "2.6", "~;>330"),
            new Ku("", "2.4", "mituke;=matu"),
            new Ku("", "1.6", ">286"),
            new Ku("", "2.6", "hirou;=kagamu"),
            new Ku("", "3.4", "sasu;=tatu"),
            new Ku("", "1.1", "maku"),
            new Ku("", "4.2", "misaki;=matu"),
            new Ku("smile", "……おはよう。", "=hanasu"),
            new Ku("", "3.2", "futari;=matu"),
            new Ku("surprise", "……だれ？", "=yubi"),
            new Ku("", "7.5", "owaru;=matu") };
        public Musubi() { hon = HON; } float shiro; bool oto;
        public override void Hajime() { app.pg.Kyoku("musubi", 0); Basho("tori", 520, 110, -70, 726); ks.asa = 1; h.hana = false; h.Fudan("matu"); h.x = SX(hx); h.y = SY(hy); Tugi(); }
        protected override void Koto(string e)
        {
            switch (e) { case "mituke": O("tiriri", 2, .5f); break; case "hirou": O("suna", 0, .6f); break; case "sasu": h.hana = true; for (int q = 0; q < 16; q++) tb.Kirari(h.x + 4, h.y - 64, E.C(0xfff0c0), 12, 40); tb.Hajike(h.x, h.y - 60, 12, 50); O("todoku", 7, .9f); app.pg.Kyoku("musubi", 1); break; case "misaki": Basho("misaki", 540, 250); ks.asa = 1; h.flip = false; shiro = 1; O("nami", 0, .6f); break; case "futari": O("tiriri", 4, .4f); break; case "owaru": app.pg.Kyoku("musubi", 2); break; }
        }
        protected override void Ugoku(float dt) { if (K("maku") >= 0 && K("misaki") < 0) shiro = M.C1(K("maku") / .9f); else shiro = Math.Max(0, shiro - dt * .9f); if (M.R() < dt * 1.1f) tb.Hana(M.R(0, E.VW), -4); }
        protected override void Owaru() { app.Musunda(); app.Dai(); app.Oeru(); }
        public override void Kaku()
        {
            ks.Kaku(); float f = K("futari");
            if (ks.na == "tori") { float a = K("hirou"); if (a < .5f) { E.D(E.Get("hana2"), SX(250), SY(712)); if (K("mituke") >= 0) Tubu.Akari(E.fg, SX(250), SY(712), 34, E.C(0xffd0a0, .35f + .2f * M.Sin(t * 4))); } else if (K("sasu") < 0) E.D(E.Get("hana2"), h.x - 14, h.y - 30 - 26 * M.IO(M.C1((a - .9f) / 1.2f))); }
            if (f >= 0) { float a = M.C1(f / 1.4f); for (int q = 0; q < 2; q++) { float x = SX(308 + q * 15 + f * 2.2f), y = SY(688 + q * 2) - M.Abs(M.Sin(t * 5 + q)) * 1.5f; E.Hako(x, y, 3, 6, E.C(q == 0 ? 0xe02838 : 0x2858e0, a)); E.Hako(x, y - 3, 3, 3, E.C(q == 0 ? 0x8a2030 : 0x203878, a)); Tubu.Akari(E.fg, x + 1, y, 12, E.C(q == 0 ? 0xff5060 : 0x60a0ff, .4f * a)); } }
            h.Kaku(); tb.Kaku(); ks.Mae(); if (shiro > 0) E.Hako(0, 0, E.VW, E.VH, E.C(0xfffaf0, shiro)); float o = K("owaru"); if (o > 2) { var s = E.Get("daiji"); float a = M.C1((o - 2) / 1.4f) * (1 - M.C1((o - 6.2f) / 1.1f)); bool ni = E.VW < s.w; E.X(E.fg, s, E.VW * .5f, Keshiki.Tate ? E.VH * .24f : 54, 1, 1, 0, E.C(0xffffff, a)); } if (o > 6.4f) E.Hako(0, 0, E.VW, E.VH, E.C(0xfffaf0, M.C1((o - 6.4f) / 1.1f))); KatariKaku();
        }
    }
}

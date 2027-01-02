// 物語の場面。古仁屋をあとにした夜、与論へ急ぐ咲が、白い入り江で足をとめる
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Siomati
{
    /// <summary>台本を進める場面のもと。ev は「;」でつなぐ：!音、ほかは名のある出来事。画面は、海の上（ue）と、水の中（naka）の二つ。切りかえは、くらく落として、また明ける（カメラは動かさない）</summary>
    public class Kaiwa : Bamen
    {
        protected readonly string na; protected Ku[] hon; protected int i = -1; protected float n, kuT, maT = 99, owari = -1; protected Ku ku; protected readonly Tubu tb = new Tubu(); protected readonly Umi umi = new Umi(); readonly Dictionary<string, float> koto = new Dictionary<string, float>();
        protected float K(string e) { float v; return koto.TryGetValue(e, out v) ? t - v : -1; } protected void O(string na, float p = 0, float v = 1, float at = 0) { app.pg.Oto(na, p, v, 0, at); } protected bool naka; bool tugiNaka; float kuraT = 9; protected float manX = -1;
        public Kaiwa(string na) { this.na = na; HON.TryGetValue(na, out hon); }

        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            // 一つめの面のあと：はじめて、サンゴが息をする
            ["ato1"] = new[] {
                new Ku("", "1.8", "naka0;sakana1;!kira"),
                new Ku("surprise", "……あ。\nいま、小魚さんが。"),
                new Ku("smile", "ふふっ。\nマンタさん、順番は まもって くださいね。", "ue") },
            ["ato3"] = new[] {
                new Ku("", "1.6", "nami;!sio"),
                new Ku("serious", "……潮が、変わりました。"),
                new Ku("trouble", "せっかく 置いた 光が、\n流されて しまいます。"),
                new Ku("", "1.4", "manta;!manta"),
                new Ku("surprise", "えっ……？"),
                new Ku("relief", "……そっか。\nマンタさんは、流れに 乗ってるんだ。"),
                new Ku("resolve", "流れた 先で、つながるように。\nやって みます。") },
            ["ato6"] = new[] {
                new Ku("", "1.8", "naka0;usu;!suu"),
                new Ku("surprise", "光の 色が……消えた？"),
                new Ku("trouble", "影が、すこしずつ 光を 食べてる。\n……沖から、つづいて います。", "ue"),
                new Ku("", "1.6", "mite"),
                new Ku("trouble", "……だいじょうぶです。\nまだ、手は あたたかい から。") },
            // 帝国が置いていった物。とめる人も、いない
            ["ato9"] = new[] {
                new Ku("", "2.6", "naka0;uki;!nerai"),
                new Ku("resolve", "……だれかが、沈めて いった もの。"),
                new Ku("trouble", "だれも、止めに 来なかったんですね。\nずっと、ひとりで 吸いつづけて。"),
                new Ku("", "1.8", "!nerai"),
                new Ku("normal", "……もう、いいんですよ。"),
                new Ku("resolve", "はいっ。――まかせて ください。", "ue") },
        };

        protected virtual void Owaru() { app.KaiwaOwari(na); }
        protected virtual void Koto(string e) { if (e == "naka" || e == "ue") { tugiNaka = e == "naka"; kuraT = 0; } if (e == "naka0") naka = true; if (e == "sakana1") umi.Kazu(1); }
        public override void Hajime() { int k; int.TryParse(na.Length > 3 && na.StartsWith("ato") ? na.Substring(3) : "0", out k); app.pg.Kyoku(k >= 9 ? "sizuka" : "yoru", 0); umi.iki = k == 1 ? .18f : k * .05f; umi.Kazu(k == 1 ? 0 : k); Tugi(); }
        protected void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; Owaru(); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) foreach (var e in ku.ev.Split(';')) { if (e[0] == '!') O(e.Substring(1), 0, .8f); else { koto[e] = t; Koto(e); } } }
        protected virtual void Ugoku(float dt) { }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; umi.Susumu(dt); tb.Susumu(dt); float mae = kuraT; kuraT += dt; if (mae < .45f && kuraT >= .45f) naka = tugiNaka; umi.kurasa = kuraT < .45f ? M.C1(kuraT / .4f) : kuraT < 1.1f ? 1 - M.C1((kuraT - .5f) / .6f) : 0; Ugoku(dt); if (owari >= 0) { owari += dt; return; } if (t > .3f && Katari.TobuOsu(te)) { O("osu"); owari = 0; Owaru(); return; }
            bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { float m = float.Parse(ku.ji, CultureInfo.InvariantCulture); if (maT > m || osu && maT > Math.Min(m > 7 ? 5 : .7f, m)) Tugi(); return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { O("erabu", 2, .7f); Tugi(); } }
        }
        protected void KatariKaku() { if (owari >= .6f) return; if (i < hon.Length && ku.kao != "") Katari.Kaku("saki_" + ku.kao, ku.ji, n, kuT, i > 0 && hon[i - 1].kao != "" ? 9 : kuT, t); Katari.Tobasu(); }
        protected static bool Tate { get { return E.VW <= E.VH; } } protected float Sui { get { return M.Floor(E.VH * (Tate ? .46f : .52f)); } } protected float CX { get { return M.Floor(E.VW * .5f); } }

        protected virtual void UeKaku() { float s = Sui, x = CX, mn = K("manta"); umi.Kaku(s); float u = mn >= 0 ? M.Sin(M.C1(mn / 2.2f) * M.PI) * 34 : 0; umi.Noru(E.bg, x + u, s, false); float na_ = K("nami"); if (na_ >= 0) for (int i = 0; i < 12; i++) { float q = M.Fr(i * .29f + t * .35f); E.Hako(E.bg, M.Floor(q * (E.VW + 120) - 100), s + 8 + i * 9, 40 + i * 5, 1, E.C(0xc4fbff, .5f * M.C1(na_))); } }
        protected virtual void NakaKaku()
        {
            umi.Kaku(-300); if (na == "hajime") { float sz = K("siroi"); for (int q = 0; q < 26; q++) { float X = CX + (M.Fr(q * .618f) - .5f) * Math.Min(E.VW, 760), Y = E.VH - Umi.OKU - 42 - M.Fr(q * .371f) * 92, a = M.C1((sz - .7f - q * .06f) * 2); if (a > 0) E.D(E.bg, E.Get("g28_" + q % 3 + "_" + ((int)(t * 3 + q * .7f) & 3)), X, Y, E.C(0xffffff, a)); } } float u = K("uki"), us = K("usu"); if (u >= 0) UkiKaku(0, .92f); if (us >= 0) for (int q = 0; q < 5; q++) { float X = CX - 120 + q * 60, Y = E.VH * .5f + M.Sin(t + q * 2) * 10 - q % 2 * 30, k = M.C1(us * .8f - q * .15f); E.X(E.fg, E.Get("t28_" + q % 3 + "_0"), X - 14, Y - 14, 1, 1, 0, E.C(0xffffff, 1 - k)); if (k > 0) { E.D(E.fg, E.Get("siro28"), X - 14, Y - 14, E.C(0xffffff, k * (1 - M.C1(us * .5f - .9f)))); } }
            if (na == "ato1") { float k = K("sakana1"); var s = E.Get("sk0_" + ((int)(t * 7) & 1)); E.X(E.fg, s, M.Lerp(-30, CX + 30, M.Out(k / 2.4f)), E.VH * .52f + M.Sin(t * 2) * 5, 2, 2); }
        }
        protected void UkiKaku(int hibi, float yy) { float x = CX, y = M.Floor(E.VH * yy) - (Tate ? 90 : 60); if (hibi < 3) { float k = .5f + .5f * M.Sin(t * 2.4f); Tubu.Akari(E.hikari, x, y - 30, 130, E.C(0x80205c, .5f + .4f * k)); } E.X(E.fg, E.Get("uki28_" + hibi), x, y, 2, 2); if (hibi < 3) { float k = .5f + .5f * M.Sin(t * 2.4f); Tubu.Akari(E.fg, x, y - 52, 70, E.C(0xd83898, .18f + .22f * k)); for (int q = 0; q < 12; q++) { float z = M.Fr(t * .22f + q * .083f), a = q * 2.4f, r = (1 - z) * 190 + 30; E.D(E.fg, E.Get("kira" + Math.Min(4, (int)(z * 5))), x + M.Cos(a) * r, y - 50 + M.Sin(a) * r * .6f, E.C(q % 3 == 0 ? 0xff9484 : q % 3 == 1 ? 0x7cd0ff : 0xffe670, z), 200); } } }
        public override void Kaku() { if (naka) NakaKaku(); else UeKaku(); tb.Kaku(); Ato(); if (umi.kurasa > 0) E.Hako(0, 0, E.VW, E.VH, E.C(0x040818, umi.kurasa)); KatariKaku(); } protected virtual void Ato() { }
    }

    /// <summary>はじまり。急ぐ知らせと、目の前の白い海</summary>
    public sealed class Hajimari : Kaiwa
    {
        static readonly Ku[] H1 = {
            new Ku("", "3.0", "oyogu"),
            new Ku("resolve", "三ノ宮先生の 知らせ。\n朝までに、紅さんと 蒼さんへ。"),
            new Ku("smile", "マンタさん、\nもうすこしだけ、おねがいします。"),
            new Ku("", "1.8", "tomaru;!tomaru"),
            new Ku("surprise", "わっ……。\nマンタさん？"),
            new Ku("normal", "……下、ですか？"),
            new Ku("", "3.4", "naka;siroi"),
            new Ku("surprise", "……サンゴが、まっ白。"),
            new Ku("trouble", "影が、びっしり……。\n光を、ぜんぶ 取られちゃったんだ。"),
            new Ku("normal", "ここは、マンタさんが いつも\n体を 洗って もらう 場所ですね。"),
            new Ku("trouble", "掃除の 小魚さんが、\n……一ぴきも、いません。"),
            new Ku("", "2.2", "ue"),
            new Ku("trouble", "……知らせは、急ぎです。"),
            new Ku("", "1.8", "mayou"),
            new Ku("normal", "夜明けに、潮が 変わります。\n……それまで。"),
            new Ku("resolve", "それまで、ここに います。\nはいっ。――まかせて ください！", "te;!kira") };
        public Hajimari() : base("hajime") { hon = H1; }
        public override void Hajime() { app.pg.Kyoku("yoru", 0); Tugi(); }
        protected override void Koto(string e) { base.Koto(e); if (e == "siroi") app.pg.Kyoku("sizuka", 0); if (e == "te") app.pg.Kyoku("yoru", 1); }
        protected override void UeKaku()
        {
            float s = Sui, tm = K("tomaru"), te = K("te"); umi.Kaku(s); if (tm < 0) { float k = M.Out(t / 3.2f); umi.Oyogu(E.bg, M.Lerp(-120, CX, k), s + 1 + M.Floor(M.Sin(t * 2) * 2), true); for (int q = 0; q < 8; q++) { float z = M.Fr(t * .9f + q * .125f); E.Hako(E.bg, M.Floor(M.Lerp(-120, CX, k) - 70 - z * 60), s + 4 + q % 4 * 3, 18 * (1 - z), 1, E.C(0xd4fcff, .8f * (1 - z))); } } else umi.Noru(E.bg, CX, s, te >= 0);
            if (te >= 0) { float k = M.C1(te / 1.2f); for (int q = 0; q < 3; q++) { float a = t * 1.5f + q * 2.09f, r = 30 * k; E.D(E.fg, E.Get((E.VH >= 470 ? "t28_" : "t20_") + q + "_0"), CX + 16 + M.Cos(a) * r - 10, s - 34 + M.Sin(a) * r * .45f - 10, E.C(0xffffff, k)); } Tubu.Akari(E.hikari, CX + 14, s - 30, 90 * k, E.C(0x8090a0, .8f)); }
        }
    }

    /// <summary>結び。光が満ちて、朝には、また白い。けれど</summary>
    public sealed class Musubi : Kaiwa
    {
        static readonly Ku[] H2 = {
            new Ku("", "2.2", "naka0;uki"),
            new Ku("", "4.6", "hiraku;!hiraku"),
            new Ku("joy", "……わぁ。"),
            new Ku("", "3.0", "mitiru"),
            new Ku("relief", "おかえりなさい。"),
            new Ku("", "5.2", "sameru;!sio"),
            new Ku("surprise", "……あ。"),
            new Ku("trouble", "……ひと晩では、\nもどらないんですね。"),
            new Ku("", "3.6", "hitotu"),
            new Ku("surprise", "――あ。"),
            new Ku("", "2.4", "hitotu2;!kira"),
            new Ku("smile", "……また、来ます。\nかならず。"),
            new Ku("", "2.6", "ue;asa"),
            new Ku("resolve", "マンタさん。\n行きましょう。"),
            new Ku("", "9.5", "yuku;!kamome") };
        public Musubi() : base("musubi") { hon = H2; }
        public override void Hajime() { app.pg.Kyoku("sizuka", 0); umi.iki = .3f; umi.Kazu(6); Tugi(); }
        protected override void Owaru() { app.Musunda(); app.Dai(); app.Oeru(); }
        protected override void Koto(string e) { base.Koto(e); if (e == "hiraku") { app.pg.Kyoku("musubi", 0); umi.Kazu(22); for (int q = 0; q < 40; q++) tb.Kirari(CX, E.VH * .6f, E.C(0xffe8ff), 30, 160); } if (e == "asa") app.pg.Kyoku("musubi", 1); }
        protected override void Ugoku(float dt) { float h = K("hiraku"), s = K("sameru"); if (s >= 0) umi.iki = M.Tikaku(umi.iki, 0, .9f, dt); else if (h > .4f) { umi.iki = Math.Min(1, umi.iki + dt * .32f); if (M.R() < dt * 30) tb.Kirari(M.R(0, E.VW), M.R(E.VH * .4f, E.VH), E.C(new[] { 0xffb0a8, 0xa0e4ff, 0xffe880, 0xe8c0ff }[M.Ri(4)]), 6, 20); } float a = K("asa"); if (a > .45f) umi.asa = M.C1((a - .45f) * .5f + .5f); }
        protected override void NakaKaku()
        {
            umi.Kaku(-300); float h = K("hiraku"), s = K("sameru"), o = K("hitotu"); if (h < 0) UkiKaku(Math.Min(2, 1 + (int)t), .92f); else if (h < 1.4f) { float k = M.C1(1 - h / 1.4f); E.X(E.fg, E.Get("uki28_3"), CX, M.Floor(E.VH * .92f) - (Tate ? 90 : 60), 2, 2, 0, E.C(0xffffff, k), 0, (int)(255 * (1 - k))); }
            if (h >= 0 && h < 3) { float k = h / 3, r = M.Out(k) * E.VW * .8f; Tubu.Akari(E.fg, CX, E.VH * .68f, r, E.C(0xffe8f8, .55f * (1 - k))); } if (s >= 0) { float k = M.C1(s / 5); E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x484440, .45f * k), 255); for (int q = 0; q < 5; q++) { float x0 = q * E.VW / 4f - 70 + q % 2 * 30, L = E.VH * (.62f + q % 3 * .12f); for (int j = 0; j < 4; j++) for (int z = 0; z < 7; z++) { float a = z / 7f, b = (z + 1) / 7f; E.Sen(E.fg, x0 + 110 * a, -10 + L * a, x0 + 110 * b, -10 + L * b, (6 + j * 9) * (.7f + .5f * a), E.C(0xffd8b0, .034f * k * (1 - a) * (.8f + .2f * M.Sin(t * .7f + q * 2))), 160); } } }
            // ただ一つ、色の返った枝
            if (o >= 0) { float k = M.C1((o - 1.0f) / 1.8f), x = CX + (Tate ? 92 : 186), y = E.VH - Umi.OKU - 92; if (k > 0) { umi.Hitotu(x, y, k); Tubu.Akari(E.hikari, x, y, 80, E.C(0x907068, .7f * k)); Tubu.Akari(E.fg, x, y, 46, E.C(0xff9c8c, .22f * k * (.8f + .2f * M.Sin(t * 2)))); var u = E.Get("sk0_" + ((int)(t * 6) & 1)); float f = M.Out(M.C1((o - 2.4f) / 2.4f)); if (f > 0) E.D(E.fg, u, M.Lerp(CX - 120, x - 44, f), y - 6 + M.Sin(t * 2) * 3, E.C(0xffffff, M.C1(f * 4))); } }
        }
        protected override void UeKaku()
        {
            float s = Sui, y = K("yuku"); umi.Kaku(s); if (y < 0) { umi.Noru(E.bg, CX, s, false); return; } float X = M.Lerp(CX, E.VW + 190, M.In(y / 5.4f) * .6f + M.C1(y / 5.4f) * .4f); umi.Oyogu(E.bg, X, s + 1 + M.Floor(M.Sin(t * 2) * 2), true); for (int q = 0; q < 9; q++) { float z = M.Fr(t * .9f + q * .111f); E.Hako(E.bg, M.Floor(X - 70 - z * 80), s + 4 + q % 4 * 3, 20 * (1 - z), 1, E.C(0xfff4e0, .8f * (1 - z))); }
            for (int q = 0; q < 2; q++) { float k = (y - 1.6f - q * .5f) / 4.6f; if (k <= 0) continue; int f = (int)(t * 5 + q * 2) & 3; E.D(E.bg, E.Get("km" + f), M.Lerp(-60, E.VW + 220, k), s - 92 - q * 30 + M.Sin(t * 1.6f + q) * 5); }
        }
        protected override void Ato() { float y = K("yuku"); if (y > 5) E.Hako(0, 0, E.VW, E.VH, E.C(0xfff2e0, .80f * M.C1((y - 5) / 2f))); if (y > 6) { var s = E.Get("daiji"); float f = M.C1((y - 6) / 1f), sc = Math.Min(1, (E.VW - 8) / s.w); E.X(E.fg, s, CX, E.VH * .5f - 56, sc, sc, 0, E.C(0xffffff, f)); } }
    }
}

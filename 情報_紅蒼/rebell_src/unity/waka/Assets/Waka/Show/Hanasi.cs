// 物語の場面。台本と、人の動き
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Waka
{
    /// <summary>場面の中の一人。c = k 角崎卿、t 千鶴、n 影</summary>
    public sealed class Yaku { public char c; public float x, y, t, yuki = float.NaN, v, a = 1, aYuki = 1; public bool flip; public string u = "idle"; }

    /// <summary>浜の会話。ev は「;」でつなぐ：!音、k&gt;80 歩く（まん中から）、k~ 左向き、k^ 右向き、k=draw かたち、k* 消える、ほかは名のある出来事</summary>
    public sealed class Hanasi : Bamen
    {
        static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            ["hajime"] = new[] {
                new Ku("", "3.0", "hanami"),
                new Ku("t_tease", "――花見は、もうおしまい？\n花びらが、尽きたわよ。"),
                new Ku("k_elegant", "今宵は月見をと、申しましたのに。\n……ごらんなさい。舟が、月に着きました。", "tuku;k=moon"),
                new Ku("t_think", "あら。あの子たちを\n止めに来たのに、見送るの？"),
                new Ku("k_normal", "炉のしずくが満ちるまで、\nわたしは、ここで待つのみです。", "k=idle"),
                new Ku("", "2.4", "zawa;!zawa"),
                new Ku("t_resolve", "……待っていたのは、\nあなただけじゃ、なさそうね。", "t~"),
                new Ku("k_think", "月の青に焦がれて、\n海の底から上がってきた影です。", "k~"),
                new Ku("k_dark", "道がつながれば、\n月までも、昇っていきましょう。"),
                new Ku("t_tease", "昇らせたら、どうなるの？", "t^"),
                new Ku("k_scorn", "無粋です。"),
                new Ku("k_resolve", "月見の席に、\n歌のわからぬ客は、いりません。", "k=draw;!nuku"),
                new Ku("", "1.0") },
            ["ato1"] = new[] {
                new Ku("", "1.6", "k=exit"),
                new Ku("t_smile", "おみごと。三十一文字で、\nああも暴れるものなのね。", "k=idle;t=sake"),
                new Ku("k_pleased", "力をも入れずして、天地を動かす。\n歌とは、そういうものです。", "k=declare"),
                new Ku("", "1.8", "k=moon"),
                new Ku("k_scheme", "「月読の　持てるをち水　い取り来て\n　君に奉りて」――"),
                new Ku("", "1.6"),
                new Ku("t_think", "……そこで、やめるの？", "t=idle"),
                new Ku("k_dark", "結びは、まだ、申せません。", "k=idle"),
                new Ku("t_tease", "その「君」は、\nずいぶん、大事な人なのね。"),
                new Ku("", "1.4", "k=turn"),
                new Ku("k_normal", "……潮が、引きはじめました。", "k=idle;k~") },
            ["ato2"] = new[] {
                new Ku("", "1.6"),
                new Ku("t_relief", "鶴は、祈って折るものよ。\n……だれの祈りだったのかしら。", "t^"),
                new Ku("k_think", "……。"),
                new Ku("", "2.2", "masu;k=moon;!masu"),
                new Ku("k_scheme", "月が、いちばん青い。\n……まもなく、満ちます。"),
                new Ku("t_think", "うれしい？"),
                new Ku("k_normal", "むろん。", "k=idle"),
                new Ku("t_resolve", "そう。なら、どうして、\nあなたの影が、そんなに揺れているの。"),
                new Ku("", "3.0", "kage;!kage;k~"),
                new Ku("n", "……とどけよ。"),
                new Ku("n", "何を捨てても。\nだれを、沈めても。", "n=draw"),
                new Ku("k_anger", "……わたしの声で、\n歌わないでいただきたい。", "k=draw;!nuku"),
                new Ku("", "1.0") },
            ["musubi"] = new[] {
                new Ku("", "2.6", "aru"),
                new Ku("n", "……とどけ、たい、のに。", "n=kneel"),
                new Ku("k_think", "……ええ。"),
                new Ku("", "2.8", "n*;!kieru"),
                new Ku("", "5.5", "kie;k^;k=moon;!kie"),
                new Ku("t_relief", "……青が、消えたわ。"),
                new Ku("", "2.4"),
                new Ku("k_think", "炉は、止まりましたか。", "k=idle"),
                new Ku("", "17", "yomu;k=declare"),
                new Ku("t_think", "……それが、結び。"),
                new Ku("", "2.6", "k=bow"),
                new Ku("k_elegant", "――つまらぬ歌を、お聞かせしました。", "k=idle;k^"),
                new Ku("", "1.8", "k=moon;!hirogaru"),
                new Ku("k_scheme", "……しずくは、\n満ちませんでしたか。"),
                new Ku("", "7.5", "owari") },
        };
        readonly string na; readonly Ku[] hon; int i = -1; float n, kuT, maT = 99, owari = -1; Ku ku; readonly Tubu tb = new Tubu(); readonly List<Yaku> hito = new List<Yaku>(); readonly Dictionary<string, float> koto = new Dictionary<string, float>(); readonly Hama hm = new Hama(); int yomi = -1;
        public Hanasi(string na) { this.na = na; hon = HON[na]; }
        float K(string e) { float v; return koto.TryGetValue(e, out v) ? t - v : -1; } void O(string s, float p = 0, float v = 1, float at = 0) { app.pg.Oto(s, p, v, 0, at); } Yaku H(char c) { foreach (var q in hito) if (q.c == c) return q; return null; } Yaku Oku(char c, float x, float y, bool flip = false) { var q = new Yaku { c = c, x = x, y = y, flip = flip }; hito.Add(q); return q; }
        public override void Hajime()
        {
            hm.maku = na == "hajime" ? 0 : na == "ato1" ? .6f : 1; app.pg.Kyoku(na == "hajime" ? "hanasi" : na == "ato2" ? "kage" : na == "musubi" ? "musubi" : "hanasi", 0); Oku('t', -52, 0); Oku('k', 20, 4); if (na == "musubi") { Oku('n', -6, -6).u = "idle"; H('k').x = 58; H('k').flip = true; H('t').x = -140; } Tugi();
        }
        void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; app.KaiwaOwari(na); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) foreach (var e in ku.ev.Split(';')) Yaru(e); }
        void Yaru(string e)
        {
            if (e[0] == '!') { O(e.Substring(1)); return; } var q = e.Length > 1 && ">~^=*".IndexOf(e[1]) >= 0 ? H(e[0]) : null; if (q == null) { koto[e] = t; if (e == "kage") { var z = Oku('n', -4, -14); z.a = 0; z.flip = false; z.x = -6; H('t').yuki = -112; H('t').v = 60; H('k').yuki = 62; H('k').v = 70; } if (e == "kie") app.pg.Kyoku("", 9); if (e == "yomu") app.pg.Kyoku("yomu", 0); if (e == "owari") { var k = H('k'); k.u = "exit"; k.t = 0; } return; }
            if (e[1] == '~') q.flip = true; else if (e[1] == '^') q.flip = false; else if (e[1] == '*') q.aYuki = 0; else if (e[1] == '=') { q.u = e.Substring(2); q.t = 0; } else { q.yuki = float.Parse(e.Substring(2), CultureInfo.InvariantCulture); q.v = 60; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; hm.Susumu(dt); tb.Susumu(dt); foreach (var q in hito) { q.t += dt; q.a = M.Tikaku(q.a, q.aYuki, 1.6f, dt); if (float.IsNaN(q.yuki)) continue; float s = Math.Sign(q.yuki - q.x); q.x += s * q.v * dt; if (s * (q.yuki - q.x) <= 0) { q.x = q.yuki; q.yuki = float.NaN; q.t = 0; } }
            if (M.R() < dt * (K("hanami") >= 0 && t < 9 ? 7 : 1.1f)) tb.Hana(M.R(0, E.VW), M.R(-4, E.VH * .3f)); if (K("masu") >= 0) hm.hikari = .35f * M.C1(K("masu") / 2); if (K("tuku") >= 0 && K("tuku") < .6f) hm.hikari = .6f * (1 - K("tuku") / .6f); if (K("kie") >= 0) { hm.ao = 1 - M.IO(K("kie") / 3.2f); hm.hikari = 0; hm.ake = .75f * M.IO((K("kie") - 2) / 16); } if (K("yomu") >= 0) { int y = (int)(K("yomu") / 1.55f); if (y > yomi && y < 9) { yomi = y; O("yomu", y, 1); } } if (K("owari") >= 0) hm.ake = M.Lerp(.75f, 1, M.C1(K("owari") / 6)); var ka = H('n'); if (ka != null && K("n*") < 0 && ka.aYuki == 0 && ka.a > .05f && M.R() < dt * 30) tb.Kirari(Sx(ka) + M.R(-12, 12), hm.Asi + ka.y - M.R(0, 60), E.C(0x7cc8ff), 3, 20);
            if (owari >= 0) { owari += dt; return; } if (t > .3f && Katari.TobuOsu(te)) { O("osu"); owari = 0; app.KaiwaOwari(na); return; }
            bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { float m = float.Parse(ku.ji, CultureInfo.InvariantCulture); if (maT > m || osu && maT > (m > 12 ? 14.6f : m > 7 ? 5 : Math.Min(.7f, m))) { if (K("yomu") >= 0 && K("yomu") < 16.3f) koto["yomu"] = t - 16.3f; Tugi(); } return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { O("erabu", 2, .7f); Tugi(); } }
        }
        float Sx(Yaku q) { return M.Floor(E.VW * (Hama.Tate ? .46f : .40f)) + q.x * (Hama.Tate ? .95f : 1.2f); }
        static readonly Dictionary<string, int[]> TZ = new Dictionary<string, int[]> { ["idle"] = new[] { 27, 28, 28, 27 }, ["walk"] = new[] { 8, 9, 10, 11 }, ["sake"] = new[] { 76, 77, 78, 79 } };
        static Sp Koma(Yaku q)
        {
            bool aru = !float.IsNaN(q.yuki); if (q.c == 't') { var z = TZ[aru ? "walk" : q.u]; int g = aru ? (int)(q.t * 7) & 3 : q.u == "sake" ? Math.Min(3, (int)(q.t * 4)) : (int)(q.t * 1.3f) & 3; return E.Get("t" + z[g]); }
            string u = aru ? "idle" : q.u; int f = u == "idle" ? (int)(q.t * 1.6f) & 3 : Math.Min(3, (int)(q.t * (u == "turn" ? 3 : u == "exit" ? 4 : 5))); if (u == "kneel" && q.c == 'n') { u = "idle"; f = 0; } return E.Get((q.c == 'n' ? "N_" : "K_") + u + f);
        }
        public override void Kaku()
        {
            hm.Kaku(); float asi = hm.Asi; float z = K("zawa"); if (z >= 0) for (int j = 0; j < 16; j++) { float a = M.C1((z - j * .09f) * 3); if (a <= 0) continue; float x = E.VW * (.04f + .061f * j), y = hm.Hama0 - 6 + (j * 7 % 5) * 4 - 3 * a; E.Cut(E.bg, E.Get("e0_" + (((int)(t * 5) + j) & 3)), 0, 0, 24, 14 * a, x - 12, y - 14 * a); E.Hako(E.fg, x - 3, y - 9, 2, 2, E.C(0xe8fbff, a)); E.Hako(E.fg, x + 2, y - 9, 2, 2, E.C(0xe8fbff, a)); }
            if (na != "musubi" || K("owari") < 99) { E.D(E.bg, E.Get("fune"), E.VW * (Hama.Tate ? .13f : .10f), asi - 8); Tubu.Akari(E.hikari, E.VW * (Hama.Tate ? .13f : .10f) + 42, asi - 62, 70, E.C(0x804820)); Tubu.Akari(E.bg, E.VW * (Hama.Tate ? .13f : .10f) + 42, asi - 60, 26, E.C(0xff9a40, .35f)); }
            foreach (var q in hito) { float x = Sx(q), y = asi + q.y; if (q.a < .03f) continue; hm.Kage(x, y, q.a); float o = q.c == 'n' ? (1 - q.a) * 30 * (q.aYuki > 0 ? 1 : 0) : 0; E.D(E.bg, Koma(q), x, y + o, E.C(0xffffff, q.a), 0, 0, q.flip); if (q.c == 'n') Tubu.Akari(E.hikari, x, y - 34, 50, E.C(0x2060b0, q.a)); } tb.Kaku();
            float yo = K("yomu"); if (yo >= 0) Yomu(yo); float ow = K("owari"); if (ow > 3) { E.Hako(0, 0, E.VW, E.VH, E.C(0xfff2e4, .9f * M.C1((ow - 3) / 2.4f))); var s = E.Get("daiji"); E.D(E.fg, s, E.VW * .5f, E.VH * .5f - 70, E.C(0xffffff, M.C1((ow - 4.4f) / 1.2f))); } KatariKaku();
        }
        /// <summary>月読の歌。はじめて、結びまで</summary>
        void Yomu(float a)
        {
            float f = M.C1(a * 1.2f) * M.C1((17 - a) * 1.5f); bool tate = Hama.Tate; E.Hako(0, 0, E.VW, E.VH, E.C(0x060418, .42f * f)); float w = tate ? 38 : 50, x0 = E.VW * .5f + w * 4.1f; for (int j = 0; j < 9; j++) { float k = M.C1((a - j * 1.55f) / .8f) * f; if (k <= 0) continue; var s = E.Get("ty" + j); float x = x0 - j * w - (j == 8 ? 6 : 0), y = (tate ? E.VH * .20f : 24) + (j % 2) * 14 + s.h * .5f - (1 - M.Out(k)) * 8; E.D(E.fg, s, x, y, j == 8 ? E.C(0xffe49c, k) : E.C(0xf4ecff, k)); if (j == 8 && k < 1) E.D(E.fg, s, x, y, E.C(0xffffff, 1 - k), 255); }
            float q = M.C1((a - 14) * 1.4f) * f; if (q > 0) { var l = Uta.TUKUYOMI_IMI.Split('\n'); for (int j = 0; j < l.Length; j++) E.Naka(12, E.VW * .5f, (tate ? E.VH - 160 : E.VH - 62) + j * 17, l[j], E.C(0xfff6e0, q), E.C(0x0a0616, q)); }
        }
        void KatariKaku() { if (owari >= .6f) return; if (i < hon.Length && ku.kao != "") Katari.Kaku(ku.kao, ku.ji, n, kuT, i > 0 && hon[i - 1].kao != "" ? 9 : kuT, t); Katari.Tobasu(); }
    }
}

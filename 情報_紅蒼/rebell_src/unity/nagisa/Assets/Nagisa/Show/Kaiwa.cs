// 物語の場面。台本と、浜での二人の動き
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public static class Moji
    {
        /// <summary>幅 w に入るように折る。半角の空白（ことばの切れ目）か、句読点のあとで折る</summary>
        public static string Oru(int f, string s, float w)
        {
            var o = new System.Text.StringBuilder(); string g = ""; foreach (var ku in Kiru(s)) { if (ku == "\n") { o.Append(g.TrimEnd()).Append('\n'); g = ""; continue; } if (E.Haba(f, (g + ku).TrimEnd()) > w && g.Length > 0) { o.Append(g.TrimEnd()).Append('\n'); g = ku.TrimStart(); } else g += ku; while (E.Haba(f, g.TrimEnd()) > w) { int n = g.Length - 1; while (n > 1 && E.Haba(f, g.Substring(0, n)) > w) n--; o.Append(g.Substring(0, n)).Append('\n'); g = g.Substring(n); } } return o.Append(g.TrimEnd()).ToString();
        }
        static IEnumerable<string> Kiru(string s) { int a = 0; for (int i = 0; i < s.Length; i++) { if (s[i] == '\n') { if (i > a) yield return s.Substring(a, i - a); yield return "\n"; a = i + 1; } else if (s[i] == ' ' || (s[i] == '、' || s[i] == '。') && i + 1 < s.Length && s[i + 1] != '」' && s[i + 1] != ' ') { yield return s.Substring(a, i + 1 - a); a = i + 1; } } if (a < s.Length) yield return s.Substring(a); }
    }

    /// <summary>台本の一行。kao = 顔（h_ ひまり、l_ レオナ、"" なら、ことばのない間）、ev = 起こること</summary>
    public struct Ku { public string kao, ji, ev; public Ku(string kao, string ji, string ev = null) { this.kao = kao; this.ji = ji; this.ev = ev; } }

    /// <summary>ことばの窓。顔（ひまりは左、レオナは右）、名札、一字ずつ出る字</summary>
    public static class Katari
    {
        public const int KW = 96, KH = 84; static bool Leo(string kao) { return kao.StartsWith("l_"); }
        static void Nafuda(float x, float y, string s, bool l) { var p = E.Get(l ? "nafuda_l" : "nafuda_h"); float w = E.Haba(12, s) + 22; for (float a = 10; a < w - 14; a += 50) E.Cut(E.fg, p, 10, 0, Math.Min(50, w - 14 - a), 18, x + a, y); E.Cut(E.fg, p, 0, 0, 10, 18, x, y); E.Cut(E.fg, p, 60, 0, 14, 18, x + w - 14, y); E.Moji(12, x + 11, y + 2, s, E.C(0xffffff), 9999, 0, E.C(0x0b0a24)); }
        public static float Takasa { get { return E.VW <= E.VH ? 104 : 74; } }
        public static void Kaku(string kao, string ji, float n, float kuT, float iri, float t)
        {
            bool tate = E.VW <= E.VH, l = Leo(kao); float w = tate ? E.VW - 12 : 616, hh = Takasa, x = M.Floor((E.VW - w) * .5f), y = E.VH - hh - 7, o = M.Floor((1 - M.Out(M.C1(iri / .35f))) * 90), tx = x + 22; E.Mado(E.Get("mado_kaiwa"), x, y + o, w, hh, 11);
            if (kao != "") { float kx = l ? x + w - KW - 14 : x + 8, ky = y + o - KH + (tate ? 2 : hh - 6), ha = kuT < .12f ? 2 : 0; E.Mado(E.Get("mado_kaiwa"), kx - 2, ky - 6, KW + 10, KH + 10, 9); E.D(E.Get("kao_" + kao), kx + 3, ky - 1 - ha); if (!tate) tx = l ? x + 24 : x + KW + 26; string na = l ? "中橋 レオナ" : "中橋 ひまり"; float nw = E.Haba(12, na) + 22; Nafuda(tate ? l ? kx - nw - 6 : kx + KW + 14 : tx - 6, y + o - 12, na, l); }
            string s = tate ? Moji.Oru(16, ji, w - 40) : ji; E.Moji(16, tx, y + o + (tate ? 20 : 17), s, E.C(0xf4fbff), (int)n, 24, E.C(0x05060f)); if (n >= ji.Length) { float b = M.Abs(M.Sin(t * 4)) * 3; E.D(E.Get("kame" + ((int)(t * 6) & 3)), (tate || !l ? x + w - 24 : x + w - KW - 36), y + o + hh - 12 - b, E.SIRO, 0, 0, true); }
        }
        public static void Tobasu() { E.Moji(12, E.VW - 66, 8, "とばす", E.C(0xcfe4ff, .85f), 9999, 0, E.C(0x05060f, .8f)); E.D(E.Get("ic_next"), E.VW - 16, 15, E.C(0xffffff, .85f)); }
        public static bool TobuOsu(Te te) { return te.yasumi || te.modoru || te.osu && te.x > E.VW - 74 && te.y < 30; }
        public static void Okuru(ref float n, string ji, string kao, float dt, IPage pg) { float mae = n; n += dt * 27; if (n < ji.Length && (int)mae != (int)n && (int)n % 2 == 0 && kao != "") pg.Oto("moji", Leo(kao) ? -3 : 2, .5f, 0, 0); }
    }

    /// <summary>台本を進める場面のもと</summary>
    public abstract class Hanasi : Bamen
    {
        protected Ku[] hon; protected int i = -1; protected float n, kuT, maT = 99, owari = -1; protected Ku ku; protected readonly Hama hm = new Hama(); protected readonly Simai h = new Simai(true), l = new Simai(false); protected readonly Tubu tb = new Tubu(); protected bool mado = true;
        protected float JY { get { return E.VH - Katari.Takasa - (Hama.Tate ? 36 : 18); } } protected static float HX(float x) { return Hama.Tate ? E.VW * .5f + (x - 336) * .58f : x + (E.VW - 640) * .5f; }
        protected abstract void Koto(string e); protected abstract void Owaru(); protected virtual void Ugoku(float dt) { } protected virtual bool Matu { get { return false; } }
        protected void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; Owaru(); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) Koto(ku.ev); }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; hm.ageru = Hama.Tate ? 92 : 62; hm.Susumu(dt); h.y = l.y = JY; h.Susumu(dt); l.Susumu(dt); tb.Susumu(dt); Ugoku(dt); if (owari >= 0) { owari += dt; return; } if (Katari.TobuOsu(te)) { app.pg.Oto("osu", 0, 1, 0, 0); owari = 0; Owaru(); return; }
            if (Matu) { kuT = 0; return; } bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { if (maT > Ma || osu && maT > Mate) Tugi(); return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { app.pg.Oto("erabu", 2, .7f, 0, 0); Tugi(); } }
        }
        /// <summary>ことばのない間の長さ</summary>
        protected virtual float Ma { get { return 2.2f; } } protected virtual float Mate { get { return .6f; } }
        protected void KatariKaku() { if (owari >= .6f) return; if (mado && i < hon.Length && ku.kao != "" && !Matu) Katari.Kaku(ku.kao, ku.ji, n, kuT, Math.Min(t, i > 0 && hon[i - 1].kao == "" ? kuT : 9), t); Katari.Tobasu(); }
    }

    public sealed class Kaiwa : Hanasi
    {
        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            // 静けさと、見すごせない小さなもの
            ["hajime"] = new[] {
                new Ku("l_normal", "ひまり、急いで。夜明けまでに、\n塔の 見取り図を 仕上げるわよ。", "aruku"),
                new Ku("h_wonder", "待って、レオナ。\n……足もと。", "tomaru"),
                new Ku("", "", "mayou"),
                new Ku("l_surprise", "子ガメ？\n……海は、反対よ。"),
                new Ku("h_think", "明るいほうへ、歩くんです。\n月に 光る 海と、まちがえて。"),
                new Ku("l_focus", "帝国の、探照灯。\n……あれのせいね。", "terasu"),
                new Ku("l_normal", "行くわよ。\n私たちの 仕事は、調べること。"),
                new Ku("h_sad", "……はい。\n記録は、します。", "kamae"),
                new Ku("", "", "orosu"),
                new Ku("h_resolve", "……でも、記録だけでは、\n足りない夜も、あります。"),
                new Ku("l_yare", "…………やれやれ。"),
                new Ku("l_idea", "手で ふれるのは、だめ。\n道を、灯すの。", "kara"),
                new Ku("l_smile", "月の光だけを ためる、殻よ。\n下は 私。上は、ひまりが 合わせて。"),
                new Ku("h_joy", "はいっ。", "yaru") },
            // ふたつで、ひとつ
            ["ato1"] = new[] {
                new Ku("l_focus", "となりどうしを 入れかえるだけ。\n簡単でしょう。", "kara"),
                new Ku("h_think", "下の殻だけだと……\nお皿、ですね。"),
                new Ku("l_normal", "上だけなら、落ちて われるわ。"),
                new Ku("h_smile", "ふたつ そろって、卵。\n……なんだか、いいですね。"),
                new Ku("l_shy", "べ、別に。\n理論どおりよ。", "tere") },
            // はじめての、道
            ["ato2"] = new[] {
                new Ku("", "", "miti"),
                new Ku("h_joy", "ついて いきます。\n光の子の、あとを……！", "yorokobi"),
                new Ku("l_relief", "……ちゃんと、海を 向いてる。"),
                new Ku("h_wonder", "レオナ。あいだに 物を はさんだ時、\n光が、強くなりました。"),
                new Ku("l_idea", "ちがう物を つつむほど、\n殻は ふくらむの。", "kara"),
                new Ku("h_gentle", "おなじ物は、消えるのに。"),
                new Ku("l_smile", "ええ。\nちがうから、残るのよ。") },
            // 待つことも、手のうち
            ["ato3"] = new[] {
                new Ku("l_ira", "もっと 速く。\n夜が 明けるわ。", "iraira"),
                new Ku("h_focus", "……すこし、待って ください。"),
                new Ku("l_anger", "待ってたら、落ちてくるでしょう！"),
                new Ku("h_focus", "いい瞬間は、待たないと\n来ないんです。", "kamae"),
                new Ku("", "", "satuei"),
                new Ku("l_surprise", "……止まった。"),
                new Ku("h_smile", "……撮れました。") },
            // どれとも合わないもの
            ["ato4"] = new[] {
                new Ku("l_surprise", "なに、これ。\n……鉄の、輪？", "kane"),
                new Ku("h_sad", "帝国の、網の おもりです。\n浜に、たくさん 落ちていて。"),
                new Ku("l_focus", "どれとも 合わない。\nじゃまな だけね。"),
                new Ku("h_gentle", "……なら、\nまるごと つつみましょう。"),
                new Ku("l_idea", "……そう。\nそういう 手も、あるわね。") },
            // 急ぐ人の、失敗
            ["ato5"] = new[] {
                new Ku("", "", "kuzure"),
                new Ku("l_sad", "……積みすぎた。\nあせったのは、私。", "hiza"),
                new Ku("h_gentle", "ほどけば、いいんです。"),
                new Ku("l_resolve", "……ほどく 結界なら、\n得意よ。", "tatu"),
                new Ku("h_smile", "下の殻は、\nのこして おいて くださいね。"),
                new Ku("l_smile", "わかってる。\nやりなおす 場所は、残すわ。", "kekkai") },
            // 満ちてくる潮
            ["ato6"] = new[] {
                new Ku("l_focus", "潮が、上がってきた。\n足場が、下から 押されるわね。", "sio"),
                new Ku("h_relief", "でも、子ガメには\n近くなりました。"),
                new Ku("h_joy", "海のほうから、\n来てくれたんです。"),
                new Ku("l_shy", "……ひまりの、そういう ところ。"),
                new Ku("h_wonder", "はい？"),
                new Ku("l_shy", "……なんでも ないわ。", "tere") },
            // だれかの、しるし
            ["ato7"] = new[] {
                new Ku("h_wonder", "レオナ、これ。\n巣の まわりに、しるしが。", "sirusi"),
                new Ku("l_normal", "赤い花……。\nまだ、新しいわ。"),
                new Ku("h_gentle", "だれかが、ずっと\n見守って いたんですね。", "toru"),
                new Ku("", "", "kage"),
                new Ku("l_surprise", "ひまり、伏せて！", "fuseru") },
            // 聞くまでもないこと
            ["ato8"] = new[] {
                new Ku("h_trouble", "見つかったら、\n調べは、そこまで ですね。"),
                new Ku("l_normal", "二人とも、つかまるわ。"),
                new Ku("h_think", "……引きあげますか？"),
                new Ku("", "", "miru"),
                new Ku("l_normal", "あと、何匹？"),
                new Ku("h_joy", "……数えて あります！"),
                new Ku("l_yare", "なら、聞くまでも ないでしょう。") },
            // ふたりの歩はば
            ["ato9"] = new[] {
                new Ku("l_surprise", "巡視機……！\n塔から、飛んだわ。", "junsi"),
                new Ku("h_focus", "あと、三十匹。"),
                new Ku("l_focus", "……ひまり。\n私、急がないから。"),
                new Ku("h_trust", "はい。\n私も、待ちすぎません。"),
                new Ku("l_resolve", "行くわよ。", "yaru") },
        };
        readonly string na; float ev, karaT = -1, kaneT = -1, kuzT = -1, sioT = -1, junT = -1, satT = -1, sirT = -1; bool aruki, terasi; float hx, lx;
        public Kaiwa(string na) { this.na = na; hon = HON[na]; }
        public override void Hajime()
        {
            app.pg.Kyoku(na == "ato9" ? "junsi" : "yoru", na == "hajime" ? 0 : 1); hm.waki = 300; hm.umi = na == "hajime" ? 0 : .1f * (na[3] - '0'); hx = HX(300); lx = HX(372); h.x = hx; l.x = lx; l.flip = true; h.Fudan("matu"); l.Fudan("matu");
            if (na == "hajime") { aruki = true; h.x = HX(150); l.x = HX(236); h.Fudan("aruku"); l.Fudan("aruku"); l.flip = false; h.vx = l.vx = 62; } else if (na != "ato2" && na != "ato5") for (int q = 0; q < 2; q++) hm.Aruku(HX(480) + q * 60, JY + 12 + q * 5); if (na == "ato6" || na == "ato7") hm.umi = .7f; Tugi();
        }
        public override void Kawaru(float w0, float h0) { aruki = false; h.vx = l.vx = 0; hx = HX(300); lx = HX(na == "hajime" ? 388 : 372); h.x = hx; l.x = lx; h.Fudan("matu"); l.Fudan("matu"); hm.ko.Clear(); }
        protected override void Owaru() { app.KaiwaOwari(na); }
        protected override void Koto(string e)
        {
            var pg = app.pg; ev = 0; switch (e)
            {
                case "aruku": break; case "tomaru": h.vx = 0; h.Fudan("matu"); h.Do("hikui", 0); aruki = false; l.vx = 0; l.Fudan("matu"); l.Do("furi", 1.2f); l.flip = true; break;
                case "mayou": for (int q = 0; q < 3; q++) hm.Aruku(h.x + 26 + q * 24, JY + 11 + q % 2 * 5, q * .5f, true); pg.Oto("kosokoso", 0, .8f, 0, .1f); break; case "terasu": terasi = true; l.flip = false; l.Do("kaiseki", 2.4f); pg.Oto("aka", 0, .7f, .5f, 0); break; case "kamae": h.Do("kamae", 0); h.flip = false; break; case "orosu": h.Do("miru", 0); break;
                case "kara": karaT = 0; l.Do("te", 2f); l.flip = true; pg.Oto("sita", 0, .9f, .1f, 0); pg.Oto("sita", 5, .7f, .1f, .35f); break; case "yaru": h.Do("ketui", 0); l.Do("ketui", 0); h.hop = 1; pg.Oto("hane", 0, .6f, 0, 0); break; case "tere": l.Do("tere", 0); break; case "yorokobi": h.Do("te", 1.6f); h.hop = 1; break;
                case "miti": for (int q = 0; q < 3; q++) { hm.Umareru(HX(252), JY - 30, HX(200) - q * 20, JY + 8 + q * 4, q * .14f); hm.Aruku(HX(330) + q * 26, JY + 12 + q * 4, .3f + q * .3f); } pg.Oto("umare", 0, .9f, 0, 0); h.Do("sagasu", 0); h.flip = true; break; case "iraira": l.Do("jikoku", 0); break; case "satuei": satT = 0; h.Do("utu", 1.2f); pg.Oto("shutter", 0, 1, 0, .15f); break;
                case "kane": kaneT = 0; l.Do("odoroki", 1.5f); pg.Oto("oti", 0, .7f, 0, 0); pg.Oto("kane", 0, 1, 0, .42f); break; case "kuzure": kuzT = 0; pg.Oto("kuzure", 0, 1, 0, .2f); l.Do("odoroki", 0); break; case "hiza": l.Do("hiza", 0); break; case "tatu": l.Do("ketui", 0); break; case "kekkai": l.Do("kekkai", 0); karaT = 9; pg.Oto("kekkai", 0, .8f, 0, 0); break;
                case "sio": sioT = 0; l.Do("odoroki", 1); pg.Oto("sio", 0, 1, -.3f, 0); break; case "sirusi": sirT = 0; h.flip = false; h.x = HX(400); l.x = HX(330); l.flip = false; h.Do("hikui", 0); break; case "toru": h.Do("omoide", 0); break; case "kage": terasi = true; pg.Oto("aka", -3, 1, .5f, 0); break; case "fuseru": h.Do("hiza", 0); l.Do("hiza", 0); break;
                case "miru": for (int q = 0; q < 4; q++) hm.Aruku(HX(420) + q * 34, JY + 10 + q % 3 * 4, q * .2f); h.flip = true; pg.Oto("kosokoso", 2, .6f, 0, 0); break; case "junsi": junT = 0; h.Do("odoroki", 1.4f); l.Do("odoroki", 1.4f); l.flip = false; h.flip = false; pg.Oto("junki", 0, 1, .6f, 0); break;
            }
        }
        protected override void Ugoku(float dt)
        {
            ev += dt; if (aruki && l.x > HX(388)) { l.vx = 0; l.Fudan("matu"); } if (aruki && h.x > HX(300)) { h.vx = 0; h.Fudan("matu"); } if (karaT >= 0) karaT += dt; if (kaneT >= 0) { float m = kaneT; kaneT += dt; if (m < .42f && kaneT >= .42f) tb.Hibana(HX(336), JY - 4, 14); } if (kuzT >= 0) { float m = kuzT; kuzT += dt; for (int q = 0; q < 6; q++) { float a = .25f + q * .1f; if (m < a && kuzT >= a) tb.Hajike(HX(440) + (q % 2) * 20 - 10, JY - 20 - (5 - q) * 20, 1 + q % 5); } } if (sioT >= 0) { sioT += dt; hm.umi = .7f; if (M.R() < dt * 14) tb.Sibuki(M.R(0, hm.Kisi(JY + 10) + 30), JY + 14, 3); } if (junT >= 0) junT += dt; if (satT >= 0) satT += dt; if (sirT >= 0) sirT += dt;
            if (terasi) { hm.toX = na == "hajime" ? E.VW - 30 : M.Lerp(E.VW + 60, HX(365), M.IO(M.C1(ev / (ku.ev == "fuseru" ? .01f : 2f)))); hm.toY = JY + 10; }
        }
        public override void Kaku()
        {
            float jy = JY; hm.Kaku(); if (sirT >= 0) { float x = HX(440); E.D(E.Get("su"), x - 4, jy + 8); E.D(E.Get("medama"), x + 24, jy + 6); }
            if (terasi) hm.Terasu(hm.ToX, hm.ToY, 42); hm.KoKaku(false);
            if (junT >= 0) { float k = M.Out(M.C1(junT / 1.6f)), x = M.Lerp(E.VW + 110, E.VW * .5f + (Hama.Tate ? 60 : 130), k), y = jy - (Hama.Tate ? 230 : 190) + M.Sin(t * 1.5f) * 4; Tubu.Suji(x, y + 26, x - 120 + M.Sin(t * .8f) * 60, jy + 20, 40, 0xffe4f4, .9f); E.D(E.Get("jun" + ((int)(t * 20) % 3)), x, y); Tubu.Akari(E.hikari, x, y + 20, 90, E.C(0x904070, .8f)); }
            l.Kaku(); h.Kaku(); hm.KoKaku();
            if (karaT >= 0 && (na == "hajime" || na == "ato1" || na == "ato2" || na == "ato5")) { float k = M.Back(M.C1(karaT / .5f)), x = (h.x + l.x) * .5f, y = jy - 46 + M.Sin(t * 2) * 2; bool awa = na == "hajime" && i >= 12 || na == "ato1" && i >= 3 || na == "ato2"; float a = awa ? M.Lerp(26, 9, M.IO(M.C1((na == "ato2" ? karaT : ev) / .6f))) : 24; Tubu.Akari(E.fg, x, y, 52, E.C(0xbfe4ff, .3f * k)); Tubu.Akari(E.hikari, x, y, 100, E.C(0x4080a0, .8f * k)); E.X(E.Get("m6"), x, y + a * .5f + 4, k, k); if (na != "ato5") E.X(E.Get("m7"), x, y - a * .5f - 4, k, k); }
            if (kaneT >= 0) { float q = M.C1(kaneT / .42f), y = M.Lerp(-30, jy - 12, q * q) - (kaneT > .42f ? M.Abs(M.Sin((kaneT - .42f) * 9)) * 16 * M.Exp(-(kaneT - .42f) * 5) : 0); E.D(E.Get("m8"), HX(336), y); }
            if (kuzT >= 0) for (int q = 0; q < 6; q++) if (kuzT < .25f + q * .1f) { int z = 5 - q; E.D(E.Get("m" + (1 + q % 5)), HX(440) + M.Sin(kuzT * 30 + z) * z * .8f, jy - 14 - z * 22); }
            tb.Kaku(); hm.Mae(); if (satT >= 0 && satT < 1.2f) { float a = satT < .15f ? 0 : 1 - (satT - .15f) / .9f; E.Hako(0, 0, E.VW, E.VH, E.C(0xffffff, a * .9f)); } KatariKaku();
        }
    }
}

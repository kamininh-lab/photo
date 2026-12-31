// 物語の場面。台詞の台本と、ほのか・泡・目の動き
using System;
using System.Collections.Generic;

namespace Awa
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

    /// <summary>台本の一行。kao = 顔（"" なら、だれでもない声）、ev = 起こること</summary>
    public struct Ku { public string kao, ji, ev; public Ku(string kao, string ji, string ev = null) { this.kao = kao; this.ji = ji; this.ev = ev; } }

    /// <summary>ことばの窓。顔、名札、一字ずつ出る字</summary>
    public static class Katari
    {
        const int KAO = 96;     // 顔の絵の大きさ（12-31 の主君の声で、128 から縮めた）
        static string Na(string kao) { return kao == "beni" ? "紅" : kao.StartsWith("kikai") ? "巻き取り機" : kao == "hoso" ? "港の 放送" : "梨之迫 ほのか"; }
        static void Nafuda(float x, float y, string s) { var p = E.Get("nafuda"); float w = E.Haba(12, s) + 22; for (float a = 10; a < w - 14; a += 50) E.Cut(E.fg, p, 10, 0, Math.Min(50, w - 14 - a), 18, x + a, y); E.Cut(E.fg, p, 0, 0, 10, 18, x, y); E.Cut(E.fg, p, 60, 0, 14, 18, x + w - 14, y); E.Moji(12, x + 11, y + 2, s, E.C(0xfff6de), 9999, 0, E.C(0x2b0a2a)); }
        /// <summary>n = 何字まで出したか、kuT = この一行の秒、iri = 窓が上がってくる秒</summary>
        public static void Kaku(string kao, string ji, float n, float kuT, float iri, float t)
        {
            bool tate = E.VW <= E.VH, kikai = kao.StartsWith("kikai") || kao == "hoso"; float w = tate ? E.VW - 12 : 616, hh = tate ? 104 : 78, x = M.Floor((E.VW - w) * .5f), y = E.VH - hh - 7, o = M.Floor((1 - M.Out(M.C1(iri / .35f))) * 90), tx = x + 22; E.Mado(E.Get("mado_kaiwa"), x, y + o, w, hh, 11);
            if (kao != "") { float kx = x + 8, ky = y + o - KAO + (tate ? 4 : hh - 6), ha = kuT < .12f ? 2 : 0, ue = tate ? 4 : 0; E.Mado(E.Get("mado_kaiwa"), kx - 2, ky - 6 - ue, KAO + 10, KAO + 10, 9); E.D(E.Get(kao == "kikai2" ? "kao_kikai" : "kao_" + kao), kx + 3, ky - 1 - ue - ha); if (kao == "kikai2") E.D(E.Get("kmo2"), kx + 51.5f, ky + 49.5f - ue - ha); if (!tate) tx = x + KAO + 26; Nafuda(tate ? kx + KAO + 14 : tx - 6, y + o - 12, Na(kao)); }
            string s = tate ? Moji.Oru(16, ji, w - 40) : ji; E.Moji(16, tx, y + o + (tate ? 20 : 19), s, E.C(kikai ? 0xffb4e0 : 0xfff6de), (int)n, 24, E.C(0x05040f)); if (n >= ji.Length) { float b = M.Abs(M.Sin(t * 4)) * 3; E.D(E.Get("ito0_" + ((int)(t * 8) & 3)), x + w - 22, y + o + hh - 20 - b); }
        }
        public static void Tobasu() { E.Moji(12, E.VW - 66, 8, "とばす", E.C(0xcfd4ff, .85f), 9999, 0, E.C(0x05040f, .8f)); E.D(E.Get("ic_next"), E.VW - 16, 15, E.C(0xffffff, .85f)); }
        public static bool TobuOsu(Te te) { return te.yasumi || te.modoru || te.osu && te.x > E.VW - 74 && te.y < 30; }
        /// <summary>字を一つずつ送る。音もここで</summary>
        public static void Okuru(ref float n, string ji, string kao, float dt, IPage pg) { bool k = kao.StartsWith("kikai") || kao == "hoso"; float mae = n; n += dt * (k ? 17 : 27); if (n < ji.Length && (int)mae != (int)n && (int)n % 2 == 0 && kao != "") pg.Oto(k ? "kikaiji" : "moji", kao == "beni" ? 4 : 0, .5f, 0, 0); }
    }

    public sealed class Kaiwa : Bamen
    {
        // ---- 台本 ----
        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            // 庭。みんなが眠った夜の静けさと、小さな決心
            ["hajime"] = new[] {
                new Ku("normal", "……ふたりとも、よく ねてます。\nミキ、三杯も 飲んだから。", "yoru"),
                new Ku("worry", "明日は もう、古仁屋の 港。\nわたしに、できること……。"),
                new Ku("normal", "おばあちゃんの、大島紬の はぎれ。\nこれで、お守りを 二つ。", "hagire"),
                new Ku("puzzled", "……あれ？　ぬう糸が、ない。", "sagasu"),
                new Ku("worry", "そうだった。島の糸は、\n帝国が、ぜんぶ 持っていったんだ……。"),
                new Ku("surprise", "えっ……、泡？\n川のほうから、いっぱい……。", "awa"),
                new Ku("realize", "この中、糸です。\nおばあちゃんが 染めた色……！", "miru"),
                new Ku("cheer", "おばあちゃん、糸車、借りますね。\n……たぶん、使えます。", "guruma") },
            // 1 面のあと。ほどけた手ざわりと、つぎの泡
            ["ato1"] = new[] {
                new Ku("happy", "ほどけた……！\nちゃんと、布に なってます。", "yorokobi"),
                new Ku("normal", "糸は、ほどいたら すぐ 織る。\n……おばあちゃんの、口ぐせです。"),
                new Ku("puzzled", "つぎの泡、\nまっすぐじゃ 届きません。", "kabe"),
                new Ku("joy", "……でも、遠まわりなら\n得意です。") },
            ["ato2"] = new[] {
                new Ku("joy", "壁に ぽんっ、て。\nお手玉 みたいです。", "yorokobi"),
                new Ku("surprise", "わっ、こんどは、\nぶどうみたいに つながってる。", "fusa") },
            // 3 面のあと。森へ
            ["ato3"] = new[] {
                new Ku("joy", "いっぺんに、あんなに……！", "yorokobi"),
                new Ku("surprise", "あっ、待って。\n残りの泡が、森のほうへ……！", "nigeru"),
                new Ku("worry", "夜の森。\n……ひとりで、入ったこと ないけど。", "suwaru"),
                new Ku("cheer", "だいじょうぶ。\n道に 迷うのは、慣れてます。", "deru") },
            // ガジュマル。だれかの気配
            ["mori"] = new[] {
                new Ku("puzzled", "たしか、この根っこを 右に……。", "hairu"),
                new Ku("puzzled", "……あれ？\nさっきも、ここを 通ったような。", "me1"),
                new Ku("surprise", "いま、だれか……。", "me0"),
                new Ku("normal", "……風、ですよね。たぶん。") },
            ["ato4"] = new[] {
                new Ku("puzzled", "線が、さかさまに 見えました。\n……わたし、もう 寝てます？"),
                new Ku("normal", "赤い目を 見たら、そっと 離れる。\n……そう、教わったんですけど。"),
                new Ku("worry", "……どっちが 「離れる」ほうか、\nわからなくて。", "mehoso") },
            ["ato5"] = new[] {
                new Ku("joy", "さかさま、ちょっと 慣れてきました。\n右に 行きたい時は、左 ですね。"),
                new Ku("surprise", "えっ……。 線が、消えた？", "kesu"),
                new Ku("puzzled", "左の 目と、右の 目。\n……けんか、してます？", "futakumi"),
                new Ku("talk", "黒糖、どっちから\n先に わたしましょう。", "dasu") },
            // 怒らない人と、赤い目
            ["hanbun"] = new[] {
                new Ku("puzzled", "道を まちがえさせたの、\nあなたたち ですか？", "meall"),
                new Ku("talk", "わたし、いつも まちがえてるから……\nぜんぜん、気づきませんでした。", "memaru"),
                new Ku("joy", "黒糖、はんぶんこ しましょう。\nおばあちゃんの です。", "satou"),
                new Ku("", "…………。", "tabe"),
                new Ku("realize", "……そっち、ですか？", "yubi") },
            // 住用の川ぐち。まちがえた道が、よかった道になる
            ["kawa"] = new[] {
                new Ku("puzzled", "あれ……？ ここ、\n住用の 川ぐちです。", "hairu"),
                new Ku("worry", "森の 奥へ 行くはずが。\n……また、まちがえました。"),
                new Ku("surprise", "あっ……。", "awakawa"),
                new Ku("realize", "泡が、こんなに。\nみんな、ここに 流れついて……。"),
                new Ku("happy", "……まちがえた 道で、\nよかったんだ。") },
            // 待つ人の、夜
            ["ato7"] = new[] {
                new Ku("normal", "潮は、待ってると 来ます。\nいそいでも、来ません。"),
                new Ku("worry", "わたし、いつも\n待ってる ほうなんです。"),
                new Ku("normal", "……でも、今夜は。", "ma"),
                new Ku("guide", "おばあちゃんの、泥つぼです。\n糸車の となりに、あったので。", "tubo"),
                new Ku("talk", "木の しぶと、泥の 鉄。\nふたつ そろうと、黒に なるんです。"),
                new Ku("joy", "……すこしだけ、借りますね。") },
            ["ato8"] = new[] {
                new Ku("happy", "黒が、つやつや。\n……いい布に なります。", "yorokobi"),
                new Ku("normal", "おばあちゃんの 手、\nいつも 黒いんです。 爪の 中まで。"),
                new Ku("joy", "……わたしの いちばん、\n好きな 色です。"),
                new Ku("surprise", "あっ、潮と いっしょに、\n泡が 海のほうへ……！", "nagare") },
            ["ato9"] = new[] {
                new Ku("worry", "泡が、港のほうへ……。", "nagare"),
                new Ku("puzzled", "……流れてる、んじゃ ない。"),
                new Ku("surprise", "引っぱられてる。", "hiku") },
            // 帝国の荷あげ場。ひとりの小ささと、同じ箱の多さ
            ["fune"] = new[] {
                new Ku("surprise", "……お船が、いっぱい。\nおなじ 箱が、いっぱい。", "hairu"),
                new Ku("worry", "この中、ぜんぶ\n島の 糸、なんでしょうか。"),
                new Ku("hoso", "積荷ハ、スベテ 同ジ箱ニ。\n未登録ノ 糸ハ、封ジルコト。", "housou"),
                new Ku("puzzled", "封じ具……。\n鉄の、錠前。", "kane"),
                new Ku("realize", "ささえを ほどけば、\n落ちる、かも。", "kane2") },
            ["ato10"] = new[] {
                new Ku("hoso", "同ジ布ナラ、ダレモ 比ベマセン。\n争イモ、ナクナリマス。", "housou"),
                new Ku("worry", "……そう、かもしれません。"),
                new Ku("normal", "でも……。", "ma"),
                new Ku("surprise", "あっ。\n……ついて きたんですか？", "mekita"),
                new Ku("talk", "おうち、はんたい ですよ？", "memaru2") },
            // 巻き取り機。はじめて、返してと言う
            ["kikai"] = new[] {
                new Ku("kikai", "未回収ノ 糸ヲ、確認。", "oriru"),
                new Ku("worry", "あの…… すみません。\nそれ、島の みんなの 糸なんです。"),
                new Ku("kikai2", "回収シマス。", "kaisyuu"),
                new Ku("surprise", "わっ……！", "kaze"),
                new Ku("lead", "……返して ください。", "kaesite") },
        };
        static string Ba(string na) { switch (na) { case "mori": case "ato4": case "ato5": case "hanbun": return "gaju"; case "kawa": case "ato7": case "ato8": case "ato9": return "mizu"; case "fune": case "ato10": case "kikai": return "fune"; } return "niwa"; }

        readonly string na; readonly Ku[] hon; int i = -1; float n, owari = -1, kuT; readonly Basho bs; readonly Hono h = new Hono(false); readonly Tubu tb = new Tubu(); Ku ku; bool hagire, fusa, nigeru, guruma, satou, tubo, nagare; float awaT, ev, satouT, fukaT, hikuT = -1, kaneT = -1, kikaiT = -1, kaiT = -1, maT = 99, hx1; bool kaneOti;
        struct Aw { public float x, y, s, p; public int iro, o; } readonly List<Aw> aw = new List<Aw>(); Sp[] tama;
        public Kaiwa(string na)
        {
            this.na = na; hon = HON[na]; bs = new Basho(Ba(na)); tama = new Sp[7]; for (int q = 1; q <= 6; q++) tama[q] = E.Get("tama" + (q - 1)); if (bs.na == "niwa") bs.kase = na == "ato1" ? 1 : na == "ato2" ? 2 : na == "ato3" ? 3 : 0; if (na.StartsWith("ato")) { guruma = true; h.kaban = false; } tubo = na == "ato8" || na == "ato9" || na == "ato10"; bs.ake = na == "ato10" ? .1f : na == "kikai" ? .24f : 0;
        }
        /// <summary>歩いて入ってくる場面</summary>
        bool Aruki { get { return na == "mori" || na == "kawa" || na == "fune"; } }
        public override void Hajime()
        {
            app.pg.Kyoku(na == "hanbun" ? "musubi" : bs.na == "niwa" ? "yoru" : na == "kikai" ? "" : bs.na, na == "hanbun" || bs.na == "niwa" || bs.na == "gaju" ? 0 : 1); Oku(); h.y = HY; bs.usaY = HY - bs.OY + 3; hx1 = na == "mori" ? 290 : bs.na == "mizu" || bs.na == "fune" ? na == "kikai" ? E.VW > E.VH ? 190 : 240 : 236 : na == "hanbun" ? 330 : 366; h.x = HX(Aruki ? -40 : hx1); if (Aruki) { h.Fudan("aruku"); h.vx = 62; }
            if (na == "hanbun") { h.kaban = true; bs.Mehiraku(true, "nemui", 3); } if (na == "ato8" || na == "ato9" || na == "ato7") for (int q = 0; q < 9; q++) aw.Add(new Aw { x = HX(300) + q * 36, y = AY + M.R(-50, 40), s = M.R(24, 46), p = M.R() * 9, iro = 1 + q % 5, o = q + 2 }); Tugi();
        }
        /// <summary>地面が見えるように、背景を持ち上げる（川ぐちと荷あげ場は、地面が絵の下のほうにある）</summary>
        void Oku() { bool hikui = bs.na == "mizu" || bs.na == "fune"; bs.soko = hikui ? 134 : 100; bs.ageru = hikui ? Math.Max(0, M.Floor((E.VH - 360) * .5f) + 342 - (E.VH - 94)) : 0; }
        static float HX(float x) { return E.VW > E.VH ? x + (E.VW - 640) * .5f : E.VW * .5f + 66 + (x - 366) * .95f * (x < 366 ? .82f : 1); } static float AY { get { return Ay(E.VW, E.VH); } } static float Ay(float w, float h) { return w > h ? h * .5f : h - 330; }
        static float Moto(float X, float w, float h) { float q = X - w * .5f - 66; return w > h ? X - (w - 640) * .5f : q / .95f / (q < 0 ? .82f : 1) + 366; }      // HX の逆
        public override void Kawaru(float w0, float h0) { if (na == "kikai") { hx1 = E.VW > E.VH ? 190 : 240; h.x = HX(hx1); } else h.x = HX(Moto(h.x, w0, h0)); for (int q = 0; q < aw.Count; q++) { var a = aw[q]; a.x = HX(Moto(a.x, w0, h0)); a.y += AY - Ay(w0, h0); aw[q] = a; } } float HY { get { return E.VW > E.VH ? Math.Min(bs.OY + (bs.na == "mizu" || bs.na == "fune" ? 342 : 316), E.VH - 94) : E.VH - 152; } }

        void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; app.KaiwaOwari(na); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.ev != null) Koto(ku.ev); }
        void Awa1(int kazu, float s0, float s1, float y0, float y1) { for (int q = 0; q < kazu; q++) aw.Add(new Aw { x = E.VW + 20 + q * 27, y = AY + M.R(y0, y1), s = M.R(s0, s1), p = M.R() * 9, iro = 1 + q % 5, o = q }); }
        void Koto(string e)
        {
            var pg = app.pg; ev = 0; switch (e)
            {
                case "hagire": hagire = true; h.Do("mieru", 0); pg.Oto("kirari", 0, .7f, 0, 0); break; case "sagasu": h.Do("kangae", 3); break; case "awa": awaT = 0; h.Do("odoroki", 1.6f); hagire = false; pg.Oto("awa", 0, 1, 0, 0); pg.Kyoku("yoru", 1); Awa1(22, 24, 46, -104, 40); break;
                case "miru": h.Do("yubi", 2.2f); break; case "guruma": guruma = true; h.Do("yorokobi", 1.4f); tb.Kemuri(h.x + 46, h.y - 6); pg.Oto("oku", 0, 1, 0, 0); break; case "yorokobi": h.Do("yorokobi", 1.4f); break; case "fusa": fusa = true; h.Do("odoroki", 1.4f); pg.Oto("awa", 3, 1, 0, 0); break;
                case "kabe": h.Do("yubi", 2.2f); pg.Oto("awa", 3, 1, 0, 0); Awa1(9, 34, 56, -128, -96); break;
                case "nigeru": nigeru = true; h.Do("odoroki", 1.4f); pg.Oto("awa", 6, 1, 0, 0); for (int q = 0; q < 16; q++) aw.Add(new Aw { x = HX(90) + M.R(0, 380), y = AY + M.R(-60, 60), s = M.R(50, 90), p = M.R() * 9, iro = 1 + q % 5 }); break; case "suwaru": h.Do("kangae", 0); break; case "deru": h.Do("aruku", 0); h.Fudan("aruku"); h.vx = 74; guruma = false; break;
                case "hairu": break; case "me1": bs.Mehiraku(true, "hoso", 1); pg.Oto("me", -5, .5f, 0, .3f); break; case "me0": bs.Mehiraku(false); h.Do("odoroki", 1.2f); pg.Oto("me2", 0, .7f, 0, 0); break; case "meall": bs.Mehiraku(true, "naname"); pg.Oto("me", 0, .8f, 0, 0); break; case "memaru": bs.Mehiraku(true, "maru"); h.Do("tere", 1.6f); break;
                case "mehoso": bs.Mehiraku(true, "hoso"); h.Do("kangae", 0); pg.Oto("me", -5, .5f, 0, .5f); break; case "kesu": bs.Mehiraku(true, "naname", 99, 1); h.Do("odoroki", 1.4f); pg.Oto("me", -4, .9f, .4f, 0); break; case "futakumi": bs.Mehiraku(true, "itazura", 99, 0); h.Do("miru", 0); pg.Oto("me", 2, .8f, -.4f, 0); break; case "dasu": satou = true; satouT = .45f; h.Do("mieru", 0); bs.Mehiraku(true, "maru"); pg.Oto("satou", 0, .8f, 0, 0); break;
                case "satou": satou = true; satouT = 0; h.Do("kagamu", 1.4f); pg.Oto("satou", 0, 1, 0, .5f); break; case "tabe": bs.Mehiraku(true, "niko"); pg.Oto("ton", 12, .8f, -.4f, .3f); pg.Oto("ton", 16, .8f, -.4f, .5f); pg.Kyoku("musubi", 1); break; case "yubi": bs.Mehiraku(true, "niko"); h.Do("miru", 0); fukaT = .001f; pg.Oto("kirari", 5, 1, .4f, 0); break;
                case "awakawa": h.Do("odoroki", 1.6f); pg.Oto("awa", 0, 1, 0, 0); pg.Kyoku("mizu", 2); Awa1(30, 30, 60, -96, 66); break; case "ma": maT = 0; break; case "tubo": tubo = true; h.Do("oku", 1.2f); pg.Oto("oku", -3, 1, 0, .3f); pg.Oto("doro2", 0, .7f, 0, .35f); break;
                case "nagare": nagare = true; h.Do("odoroki", 1.4f); pg.Oto("sio", 0, .8f, .4f, 0); Awa1(8, 40, 70, -60, 50); break; case "hiku": hikuT = 0; h.Do("odoroki", 0); pg.Oto("maki", 0, .9f, .5f, 0); pg.Oto("maki", 2, .9f, .5f, .2f); pg.Oto("maki", 4, 1, .5f, .4f); pg.Oto("kikai2", 7, .6f, .6f, .3f); break;
                case "housou": pg.Oto("housou", 0, 1, .3f, 0); break; case "kane": kaneT = 0; h.Do("kangae", 0); pg.Oto("kane", 0, .6f, .3f, .2f); break; case "kane2": kaneT = 9; h.Do("yubi", 2f); break; case "mekita": bs.Mehiraku(true, "itazura"); h.Do("odoroki", 1.4f); pg.Oto("me", 0, .9f, 0, 0); break; case "memaru2": bs.Mehiraku(true, "maru"); h.Do("ojigi", 1.6f); break;
                case "oriru": kikaiT = 0; pg.Oto("kikai1", 0, 1, .3f, 0); pg.Oto("kikaigo", 0, 1, .2f, 1.7f); break; case "kaisyuu": kaiT = 0; pg.Oto("kikaigo", 2, 1, .2f, 0); break; case "kaze": h.Do("korobu", 0); pg.Oto("makizen", 3, .8f, .2f, 0); break; case "kaesite": h.Fudan("matu"); h.Do("te", 0); pg.Oto("don", 5, .5f, 0, 0); break;
            }
        }

        public override void Susumu(float dt, ref Te te)
        {
            Oku(); t += dt; kuT += dt; ev += dt; maT += dt; bs.usaY = HY - bs.OY + 3; bs.Susumu(dt); h.y = HY; h.Susumu(dt); tb.Susumu(dt); awaT += dt; if (satou) satouT += dt; if (fukaT > 0) fukaT += dt; if (kikaiT >= 0) kikaiT += dt; if (kaiT >= 0) kaiT += dt; if (hikuT >= 0) hikuT += dt; if (Aruki && h.vx > 0 && h.x > HX(hx1)) { h.vx = 0; h.Fudan("matukaban"); if (i < 1) h.Do("miru", 1.4f); } if (na == "ato3" && h.vx > 0 && h.x > E.VW + 40) h.vx = 0; bs.cam = M.Tikaku(bs.cam, na == "hajime" && i >= 5 ? 26 : 0, 1.2f, dt);
            for (int q = 0; q < aw.Count; q++) { var a = aw[q]; if (nigeru) { a.x += a.s * dt * 1.6f; a.y -= a.s * dt * .32f; } else if (hikuT >= 0) { a.x += (60 + hikuT * hikuT * 420) * dt * (a.s / 40); a.y += (AY - 40 - a.y) * dt * 1.4f; } else if (nagare) { a.x += a.s * dt * 1.2f; if (a.x > E.VW + 30) a.x = -20; a.y += M.Sin(t * 1.3f + a.p) * 6 * dt; } else { float tx = E.VW > E.VH ? HX(210) + (a.o % 11) * 34 : 26 + (a.o % 11) * (E.VW - 52) * .1f; a.x += (tx - a.x) * dt * .9f * (a.s / 40); } aw[q] = a; if (hikuT > .3f && M.R() < dt * 9) tb.Tama(a.x - 8, a.y, -90, 0, 0, Iro5.AKA[a.iro], .3f); }
            KaneSusumu(dt); KikaiSusumu(dt);
            if (owari >= 0) { owari += dt; return; } if (Katari.TobuOsu(te)) { app.pg.Oto("osu", 0, 1, 0, 0); owari = 0; app.KaiwaOwari(na); return; }
            if (maT < 1.1f) return; if (na == "kikai" && i == 0 && kikaiT < 1.7f) { kuT = 0; return; }       // ひと息おく。機械が降りきるまで、ことばは出さない
            Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if ((te.kettei || te.osu) && kuT > .12f) { if (n < ku.ji.Length) n = ku.ji.Length; else { app.pg.Oto("erabu", 2, .7f, 0, 0); Tugi(); } }
        }

        // 封じ具の見本：ささえの泡をほどくと、落ちる
        float KX { get { return HX(E.VW > E.VH ? 440 : 400); } } float KY { get { return AY - (E.VW > E.VH ? 78 : 90); } } float kanY, kanV;
        void KaneSusumu(float dt)
        {
            if (kaneT < 0) return; float mae = kaneT; kaneT += dt; if (kaneOti) { if (kanY < HY - 12 - KY - 24) { kanV += 900 * dt; kanY += kanV * dt; if (kanY >= HY - 12 - KY - 24) { kanY = HY - 12 - KY - 24; tb.Hibana(KX, HY - 6, 16); app.pg.Oto("tetu", 0, 1, .2f, 0); h.Do("odoroki", 1); } } return; }
            for (int q = 0; q < 3; q++) if (mae <= 9.5f + q * .09f && kaneT > 9.5f + q * .09f) { tb.Hajike(KX + (q - 1) * 28, KY, 4); app.pg.Oto("hodoke", q, 1, .2f, 0); } if (kaneT > 9.9f) { kaneOti = true; app.pg.Oto("oti", 1, 1, .2f, 0); }
        }
        void KaneKaku()
        {
            if (kaneT < 0) return; float k = kaneT >= 9 ? 1 : M.C1(kaneT / .6f), y = KY - 150 * (1 - M.Back(k, 1)); for (int q = 0; q < 3; q++) if (kaneT < 9.5f + q * .09f) { E.Sen(E.fg, KX + (q - 1) * 28, 0, KX + (q - 1) * 28, y - 12, 1, E.C(0xffb4e0, .4f)); E.D(tama[4], KX + (q - 1) * 28, y); } E.D(E.Get("tama_kane"), KX, y + 24 + kanY);
        }

        // 巻き取り機：梁から降りてきて、泡と布を吸いこむ
        float MX { get { return E.VW > E.VH ? HX(464) : E.VW * .5f + 44; } } float MY { get { float a = E.VW > E.VH ? HY - 152 : HY - 214; return a - (a + 80) * (1 - M.Back(M.C1((kikaiT - .1f) / 1.5f), .6f)) + M.Sin(t * 1.4f) * 2; } }
        void KikaiSusumu(float dt)
        {
            if (kikaiT < 0) return; if (kikaiT > 1.4f && kikaiT - dt <= 1.4f) { app.pg.Oto("don", 7, .8f, .2f, 0); app.pg.Kyoku("kikai", 1); } if (kaiT < 0 || na != "kikai") return; float mx = MX, my = MY + 36; bool tuyo = i == 3; if (M.R() < dt * (tuyo ? 70 : 24)) { float a = M.R(2.6f, 4.0f), r = M.R(90, 230), x = mx + M.Cos(a) * r, y = my - M.Sin(a) * r * .5f; tb.Tama(x, y, (mx - x) * 1.9f, (my - y) * 1.9f, 0, Iro5.AKA[1 + M.Ri(5)], .5f); }
        }
        void KikaiKaku()
        {
            if (kikaiT < 0) return; float x = MX, y = MY; int s = kaiT < 0 ? 1 : 2, f = (int)(t * (kaiT < 0 ? 4 : 12)) % 3; bool mab = M.Fr(t * .21f) > .96f; for (float q = y - 84; q > -30; q -= 30) E.Cut(E.fg, E.Get("kikai"), 100, 0, 32, 30, x - 16, q - 30); for (int g = -1; g <= 1; g += 2) E.D(E.Get("dou" + (g < 0 ? f : 2 - f)), x + g * 116, y - 34); E.D(E.Get("kikai"), x, y); E.D(E.Get("kmo" + (mab ? 0 : s)), x, y, E.SIRO, 0, kaiT >= 0 && kaiT < .3f ? (int)(200 * (1 - kaiT / .3f)) : 0); int c = s == 1 ? 0xff4cb0 : 0xff3030; Tubu.Akari(E.fg, x, y, 60, E.C(c, .24f)); Tubu.Akari(E.hikari, x, y + 20, 170, E.C(s == 1 ? 0x70205a : 0x7a1420, .9f));
        }

        public override void Kaku()
        {
            bool tate = E.VW <= E.VH; Oku(); bs.Kaku(); bs.Mae(); if (hikuT >= 0) { float a = M.C1(hikuT); Tubu.Akari(E.hikari, E.VW, AY - 40, 190, E.C(0xa0307a, a * (.8f + .2f * M.Sin(t * 9)))); Tubu.Akari(E.fg, E.VW, AY - 40, 120, E.C(0xff4cb0, .3f * a)); }
            foreach (var a in aw) { float y = a.y + M.Sin(t * 1.5f + a.p) * 6; Tubu.Akari(E.hikari, a.x, y, 54, E.C(Iro5.NAKA[a.iro], .5f)); Tubu.Akari(E.fg, a.x, y, 25, E.C(Iro5.NAKA[a.iro], .22f)); E.D(tama[a.iro], a.x, y); }
            if (fusa) for (int k = 0; k < 9; k++) { int r = k < 4 ? 0 : k < 7 ? 1 : 2, c = k < 4 ? k : k < 7 ? k - 4 : k - 7; float oy = (1 - M.Back(M.C1(ev / .7f), 1.1f)) * -160, x = HX(180) + c * 28 + r * 14, y = AY - 96 + r * 24 + oy + M.Sin(t * 1.3f) * 4; E.D(tama[1 + (k * 7 + k / 2) % 5], x, y); }
            KaneKaku(); KikaiKaku(); bool migi = bs.na == "mizu" || bs.na == "fune"; if (guruma) { var kr = E.Get("kuruma" + ((int)(t * 5) % 6)); float gx = HX(migi ? 300 : 420), gy = HY - 28; E.Hako(gx - 20, gy + 26, 40, 4, E.C(0x05040f, .4f)); E.Hako(gx - 2, gy, 4, 30, E.C(0x4a1f2e)); E.Hako(gx - 1, gy, 1, 30, E.C(0x9c4f39)); E.D(kr, gx, gy); }
            if (tubo) { float k = na == "ato7" ? M.C1(ev / .35f) : 1, x = HX(migi ? 346 : 466), y = HY - 9; if (na == "ato7" && ku.ev == "tubo") { y -= (1 - M.Back(k)) * 26; } E.Hako(x - 15, HY - 1, 30, 3, E.C(0x05040f, .4f)); E.D(E.Get("tubo"), x, y); }
            if (satou) { float k = M.C1((satouT - .5f) / .4f), x = M.Lerp(h.x + 30, h.x + 70, k), y = HY - 8 - M.Sin(k * M.PI) * 20; if (na == "ato5") { x = h.x + 34; y = HY - 62 + M.Sin(t * 2) * 1.5f; Tubu.Akari(E.fg, x, y, 26, E.C(0xffd070, .4f)); } if (satouT > .5f && (na == "ato5" || i < 3 || i == 3 && kuT < .9f)) E.D(E.Get("satou"), x, y); }
            h.Kaku();
            if (hagire) { float k = M.Back(M.C1(ev / .5f)); float x = h.x + 40, y = h.y - 80 - 8 * k + M.Sin(t * 2) * 2; Tubu.Akari(E.fg, x + 18, y + 14, 44, E.C(0xffd070, .26f)); E.Hako(x - 1, y - 1, 38, 30, E.C(0x0a0614)); E.Cut(E.fg, E.Get("nuno_hana1"), 30, 40, 36, 28, x, y, E.C(0xc8c4d8)); E.Hako(x, y, 36, 1, E.C(0xb9b4d0)); }
            // 道が、ひと筋 光る
            if (fukaT > 0) for (int k = 0; k < 26; k++) { float q = M.C1(fukaT * 1.3f - k * .09f); if (q <= 0) continue; float x = h.x + 40 + k * (tate ? 9 : 14), y = HY - 6 - k * 1.6f + M.Sin(k * 1.7f + t * 2) * 5; Tubu.Akari(E.fg, x, y, 12, E.C(0xc8f070, .7f * q)); E.Hako(M.Floor(x), M.Floor(y), 2, 2, E.C(0xf8ffd0, q)); Tubu.Akari(E.hikari, x, y, 40, E.C(0x90b040, .5f * q)); }
            tb.Kaku(); if (owari >= .6f) return; if (i < hon.Length && maT >= 1.1f && !(na == "kikai" && i == 0 && kikaiT < 1.7f)) Katari.Kaku(ku.kao, ku.ji, n, kuT, na == "kikai" && i == 0 ? kikaiT - 1.7f : maT < 9 ? maT - 1.1f : t, t); Katari.Tobasu();
        }
    }
}

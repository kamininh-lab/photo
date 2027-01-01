// 物語の場面。台本と、夜の茶花でのひなたの動き
using System;
using System.Collections.Generic;

namespace Todoke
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

    /// <summary>台本の一行。kao = 顔（koe 戸のむこう、ko ちいさな声、kihei 機兵、hina 顔の無いひなた、"" なら、ことばのない間で ji は秒）、ev = 起こること</summary>
    public struct Ku { public string kao, ji, ev; public Ku(string kao, string ji, string ev = null) { this.kao = kao; this.ji = ji; this.ev = ev; } }

    /// <summary>ことばの窓。顔、名札、一字ずつ出る字</summary>
    public static class Katari
    {
        public const int KW = 96, KH = 84; public static string Na(string k) { return k == "koe" ? "戸の むこう" : k == "ko" ? "ちいさな 声" : k == "kihei" ? "機兵" : "ひなた"; } static bool Kao(string k) { return k != "koe" && k != "ko" && k != "kihei" && k != "hina"; }
        static void Nafuda(float x, float y, string s, bool l) { var p = E.Get(l ? "nafuda_k" : "nafuda_h"); float w = E.Haba(12, s) + 22; for (float a = 10; a < w - 14; a += 50) E.Cut(E.fg, p, 10, 0, Math.Min(50, w - 14 - a), 18, x + a, y); E.Cut(E.fg, p, 0, 0, 10, 18, x, y); E.Cut(E.fg, p, 60, 0, 14, 18, x + w - 14, y); E.Moji(12, x + 11, y + 2, s, E.C(0xffffff), 9999, 0, E.C(0x0b0a24)); }
        public static float Takasa { get { return E.VW <= E.VH ? 104 : 74; } }
        public static void Kaku(string kao, string ji, float n, float kuT, float iri, float t)
        {
            bool tate = E.VW <= E.VH, f = Kao(kao); float w = tate ? E.VW - 12 : 616, hh = Takasa, x = M.Floor((E.VW - w) * .5f), y = E.VH - hh - 7, o = M.Floor((1 - M.Out(M.C1(iri / .35f))) * 90), tx = x + 22; E.Mado(E.Get("mado_kaiwa"), x, y + o, w, hh, 11); float nx = tx - 6;
            if (f) { float kx = x + 8, ky = y + o - KH + (tate ? 2 : hh - 6), ha = kuT < .12f ? 2 : 0; E.Mado(E.Get("mado_kaiwa"), kx - 2, ky - 6, KW + 10, KH + 10, 9); E.D(E.Get("kao_" + kao), kx + 3, ky - 1 - ha); if (!tate) { tx = x + KW + 26; nx = tx - 6; } else nx = kx + KW + 14; }
            Nafuda(nx, y + o - 12, Na(kao), kao == "kihei"); string s = tate ? Moji.Oru(16, ji, w - 40) : ji; E.Moji(16, tx, y + o + (tate ? 20 : 17), s, kao == "kihei" ? E.C(0xffc8e6) : E.C(0xf4fbff), (int)n, 24, E.C(0x05060f)); if (n >= ji.Length) E.D(E.Get("hana1"), x + w - 22, y + o + hh - 16 - M.Abs(M.Sin(t * 4)) * 3);
        }
        public static void Tobasu() { E.Moji(12, E.VW - 66, 8, "とばす", E.C(0xcfe4ff, .85f), 9999, 0, E.C(0x05060f, .8f)); E.D(E.Get("ic_next"), E.VW - 16, 15, E.C(0xffffff, .85f)); }
        public static bool TobuOsu(Te te) { return te.yasumi || te.modoru || te.osu && te.x > E.VW - 74 && te.y < 30; }
        public static void Okuru(ref float n, string ji, string kao, float dt, IPage pg) { float mae = n; n += dt * 27; if (n < ji.Length && (int)mae != (int)n && (int)n % 2 == 0 && kao != "") pg.Oto(kao == "kihei" ? "mojiK" : "moji", kao == "koe" ? -7 : kao == "ko" ? 7 : 1, .5f, 0, 0); }
    }

    /// <summary>台本を進める場面のもと。ev は「;」でつないだ小さな言いつけ：=動き、~ 左向き、^ 右向き、!音、&gt;行き先、&gt;&gt;走って行く、ほかは名のある出来事</summary>
    public abstract class Hanasi : Bamen
    {
        protected Ku[] hon; protected int i = -1; protected float n, kuT, maT = 99, owari = -1, yuki = -1, hx = 470, hy = 744; protected Ku ku; protected Keshiki ks; protected readonly Hina h = new Hina(true); protected readonly Tubu tb = new Tubu(); readonly Dictionary<string, float> koto = new Dictionary<string, float>();
        /// <summary>出来事が起きてからの秒（まだなら -1）</summary>
        protected float K(string e) { float v; return koto.TryGetValue(e, out v) ? t - v : -1; } protected float SX(float x) { return ks.OX + x; } protected float SY(float y) { return ks.OY + y; }
        protected void O(string na, float p = 0, float v = 1, float at = 0) { app.pg.Oto(na, p, v, 0, at); }
        protected void Basho(string na, float hx, float waki, float yoko = 0, float hy = 744) { if (ks == null || ks.na != na) ks = new Keshiki(na); ks.waki = waki; ks.yoko = yoko; this.hx = hx; this.hy = hy; yuki = -1; }
        protected abstract void Owaru(); protected virtual void Koto(string e) { } protected virtual void Ugoku(float dt) { } protected virtual void Ato() { }
        protected void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; Owaru(); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) foreach (var e in ku.ev.Split(';')) Yaru(e); }
        void Yaru(string e) { if (e[0] == '=') h.Do(e.Substring(1), 0); else if (e == "~") h.flip = true; else if (e == "^") h.flip = false; else if (e[0] == '!') O(e.Substring(1)); else if (e[0] == '>') { bool ha = e[1] == '>'; yuki = float.Parse(e.Substring(ha ? 2 : 1)); h.flip = yuki < hx; haya = ha ? 190 : 70; h.Do(ha ? "hasiru" : "aruku", 0); } else { koto[e] = t; Koto(e); } } float haya, asi;
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; ks.ageru = Keshiki.Tate ? 92 : 62; ks.Susumu(dt); if (yuki >= 0) { float s = Math.Sign(yuki - hx); hx += s * haya * dt; if ((asi += dt) > (haya > 100 ? .15f : .28f)) { asi = 0; O("asi", M.R(-2, 2), haya > 100 ? .6f : .4f); } if (s * (yuki - hx) <= 0) { hx = yuki; yuki = -1; h.Do("matu", 0); } } h.x = SX(hx); h.y = SY(hy); h.Susumu(dt); tb.Susumu(dt); Ugoku(dt); if (owari >= 0) { owari += dt; return; } if (Katari.TobuOsu(te)) { O("osu"); owari = 0; Owaru(); return; }
            bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { float m = float.Parse(ku.ji, System.Globalization.CultureInfo.InvariantCulture); if (maT > m || osu && maT > Math.Min(m > 7 ? 5 : .7f, m)) Tugi(); return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { O("erabu", 2, .7f); Tugi(); } }
        }
        protected void KatariKaku() { if (owari >= .6f) return; if (i < hon.Length && ku.kao != "") Katari.Kaku(ku.kao, ku.ji, n, kuT, Math.Min(t, i > 0 && hon[i - 1].kao == "" ? kuT : 9), t); Katari.Tobasu(); }
    }

    public sealed class Kaiwa : Hanasi
    {
        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            // ひとりで見つけてしまった怖さが、いたずらの顔に変わる
            ["hajime"] = new[] {
                new Ku("", "2.6", "fune"),
                new Ku("ketui", "……一、二、三、四。", "=yubi"),
                new Ku("komaru", "夕方より、\n一せき ふえてる。", "=matu"),
                new Ku("pout", "『島を 守りに 来た』って、\n紙まで 見せたくせに。", "=kaku"),
                new Ku("anger", "守る 人が、\n灯りを かくして 来るもんか。", "=kamae"),
                new Ku("", "1.8", "~;=matu;mati"),
                new Ku("komaru", "町の みんなに、知らせなきゃ。\nでも、大声は 機兵に 聞かれる。", "=hanasu"),
                new Ku("", "2.0", "^;>640"),
                new Ku("surprise", "……あ。", "=yubi"),
                new Ku("", "1.5", "tumu;=oku;!suna"),
                new Ku("smile", "かくれんぼの、きまり。", "=matu"),
                new Ku("smile", "戸口に 花が あったら、\nだれが 呼んでも、返事を しない。", "=hanasu"),
                new Ku("wink", "大人だって、\n子どもの ころに やったでしょ。", "=tere"),
                new Ku("ketui", "一けん のこらず、\nとどけてやる。", "=kamae"),
                new Ku("", ".9", "~;>>120") },
            // 花が、足あとになる
            ["ato1"] = new[] {
                new Ku("grin", "一けん、できあがり。", "=matu"),
                new Ku("", "1.8", "kobosu;~"),
                new Ku("surprise", "……花びらが、\n道に こぼれてる。", "=hanasu"),
                new Ku("komaru", "来た道を もどったら、\nばれちゃう。", "=kaku"),
                new Ku("grin", "だったら、いちども\nもどらなきゃ いい。", "^;=kamae") },
            // とどいた、とわかる瞬間
            ["ato2"] = new[] {
                new Ku("", "1.2", "=oku;oku;!todoku"),
                new Ku("koe", "……だれだい。", "=matu"),
                new Ku("", "1.5", "=kagamu"),
                new Ku("koe", "おや、花。\n……なつかしい ねえ。"),
                new Ku("", "2.2", "kesL;!kesu"),
                new Ku("smile", "……おぼえてて くれた。", "=tatu"),
                new Ku("grin", "つぎは、石垣の むこう。\n近道、しちゃお。", "^;=yubi") },
            // ひと息。夜の町が、自分の庭になる
            ["ato3"] = new[] {
                new Ku("", "1.3", "tobu;!tobu"),
                new Ku("laugh", "昼間なら、\nしかられてるね。", "=matu"),
                new Ku("grin", "台風でも くずれない 石垣だもん。\nあたし ひとりくらい、平気。", "=hanasu"),
                new Ku("", "1.4", "oto;!kiari"),
                new Ku("surprise", "……なんの 音？", "^;=kamae") },
            // 自分の島で、とがめられる
            ["ato4"] = new[] {
                new Ku("", "2.2", "kuru;=kagamu"),
                new Ku("kihei", "夜間の 外出は、島の 安全の ため、\n禁止されて います。"),
                new Ku("pout", "……あたしの 島だよ。"),
                new Ku("", "1.6", "=tatu;>450;ippo"),
                new Ku("surprise", "一歩 動いたら、\n一歩 動いた。", "=matu"),
                new Ku("grin", "ふふん。\nだるまさんが ころんだ、だ。", "=kamae") },
            // 返事のない戸が、島じゅうの返事になる
            ["ato5"] = new[] {
                new Ku("", "2.0", "toL;=kagamu;~;!tataku"),
                new Ku("kihei", "見回りです。\n戸を あけて ください。"),
                new Ku("", "2.4", "sizuka"),
                new Ku("kihei", "……応答、なし。"),
                new Ku("", "2.2", "saru;!kiari"),
                new Ku("grin", "かくれんぼは、", "=tatu"),
                new Ku("laugh", "あたしたちの 勝ち！", "=yatta") },
            // 人でないものにも、夜がある
            ["ato6"] = new[] {
                new Ku("", "1.8", "kaze;=aruku;!kaze"),
                new Ku("panic", "……だれか、見てる。", "=matu;me"),
                new Ku("surprise", "イシャトゥー……？", "=yubi"),
                new Ku("komaru", "枝は、折らない。\n花を くばってる だけ。", "=ojigi"),
                new Ku("", "2.4", "tojiru"),
                new Ku("surprise", "……根っこが、光ってる。", "=matu;ne;!kuguru"),
                new Ku("smile", "通って いいの？\n……ありがと。", "=ojigi") },
            // 小さい子には、遊びのままで
            ["ato7"] = new[] {
                new Ku("", "1.1", "=oku;oku;!todoku"),
                new Ku("ko", "……ひなた姉ちゃん？", "=matu"),
                new Ku("wink", "……しーっ。", "=yubi"),
                new Ku("ko", "かくれんぼ？"),
                new Ku("smile", "うん。朝までの、\nながい やつ。", "=kagamu"),
                new Ku("ko", "……オニは、だれ？"),
                new Ku("", "1.8", "=matu;utumuku"),
                new Ku("wink", "へたっぴな オニ。\nだから、ぜったい 勝てるよ。", "=tatu"),
                new Ku("", "2.0", "kesR;!kesu") },
            // 夜ふけの、ねむさ
            ["ato8"] = new[] {
                new Ku("yawn", "ふぁ……。", "=tukare"),
                new Ku("", "1.8", "sio;!mitiru"),
                new Ku("surprise", "……あ、波の 音。\n潮が、上がってきてる。", "=kamae"),
                new Ku("smile", "三つ 数えたら、また 引く。\n海は、うそを つかない。", "=matu"),
                new Ku("grin", "おかげで、\n目が さめた。", "=kamae") },
            // うつくしさと、心ぼそさ
            ["ato9"] = new[] {
                new Ku("", "4.2", "kieru;~;!kesu"),
                new Ku("smile", "……きれい。", "=matu"),
                new Ku("komaru", "あたしが、消してるんだ。\nひとつ、ひとつ。", "=hanasu"),
                new Ku("", "2.0", "ma"),
                new Ku("smile", "まっくらなのに、\nみんな、いる。", "=tere") },
            // 追いつかれる
            ["ato10"] = new[] {
                new Ku("", "2.4", "terasu;^;!kiari"),
                new Ku("surprise", "船が、\nこっちを 向いた。", "=kamae"),
                new Ku("grin", "町が 見えなくて、\nこまってるんだ。", "=matu"),
                new Ku("ketui", "でも、朝に なったら\nおしまい。", "=kamae"),
                new Ku("", ".9", "~;>>120;!kakeru") },
            // 足りない。それでも
            ["ato11"] = new[] {
                new Ku("", "1.4", "kago;=kagamu"),
                new Ku("panic", "……ひとつ、たりない。", "=matu"),
                new Ku("fluster", "ちゃんと 数えたのに。\n船ばっかり、数えてたから？", "=kaku"),
                new Ku("", "1.8", "ma;~"),
                new Ku("komaru", "つみに もどる 道は、\nもう、ない。", "=hanasu"),
                new Ku("", "1.2", "ma2;=matu;^"),
                new Ku("laugh", "……行ってから、考える！", "=yatta"),
                new Ku("", ".8", ">>860") },
            // 自分のことは、後まわし
            ["ato12"] = new[] {
                new Ku("", "1.5", "=tukare"),
                new Ku("komaru", "さいごの、一けん。", "=matu"),
                new Ku("", "2.2", "kago;=kagamu"),
                new Ku("surprise", "……あ。", "=tere"),
                new Ku("", "2.0", "hazusu;!suna"),
                new Ku("", "1.6", "=oku;oku;!todoku"),
                new Ku("koe", "……いいよ、ひなた。\nもう、おやすみ。", "=matu"),
                new Ku("", "3.4", "kesR;!kesu"),
                new Ku("hina", "……おやすみなさい。", "=ojigi"),
                new Ku("", "1.6", "ma;=matu") },
        };
        readonly string na; float kx = 900; int kb; public Kaiwa(string na) { this.na = na; hon = HON[na]; }
        public override void Hajime()
        {
            int k = na == "hajime" ? 0 : int.Parse(na.Substring(3)); app.pg.Kyoku(k == 0 || k == 9 ? "misaki" : k == 10 ? "fune" : k == 12 ? "saigo" : "tori", k < 4 ? 0 : 1); ks = null;
            switch (k) { case 0: Basho("misaki", 500, 330); break; case 1: Basho("tori", 480, 280); break; case 2: Basho("tori", 292, 130, -60, 726); h.flip = true; break; case 3: Basho("tori", 480, 270); break; case 4: Basho("tori", 430, 300); break; case 5: Basho("tori", 430, 160, -50); break; case 6: Basho("tori", 740, 540, 160); break; case 7: Basho("tori", 700, 500, 100, 726); break; case 8: Basho("misaki", 450, 260); break; case 9: Basho("misaki", 420, 90, -120); break; case 10: Basho("misaki", 520, 400); break; case 11: Basho("tori", 480, 280); break; case 12: Basho("tori", 690, 500, 100, 726); break; }
            if (k >= 3) ks.kesL = 1; if (k > 7 && k != 12) ks.kesR = 1; if (k == 5) ks.kesR = 0; if (k > 8) ks.akari = k == 9 ? 1 : .0f; if (k == 8) ks.akari = .6f; h.Fudan("matu"); h.x = SX(hx); h.y = SY(hy); Tugi();
        }
        protected override void Owaru() { app.KaiwaOwari(na); }
        protected override void Koto(string e) { switch (e) { case "hazusu": h.hana = false; for (int q = 0; q < 6; q++) tb.Kirari(h.x, h.y - 66, E.C(0xffd0c0), 6, 30); break; case "kuru": kx = 900; break; case "toL": kx = 262; kb = 1; O("tataku", 0, .8f, .9f); break; case "sio": for (int q = 0; q < 24; q++) tb.Sibuki(SX(M.R(380, 620)), SY(704), 2); break; case "tumu": tb.Hajike(h.x + 20, h.y - 30, 12, 50); break; } }
        protected override void Ugoku(float dt)
        {
            if (K("kesL") >= 0) ks.kesL = M.C1(K("kesL") / 1.1f); if (K("kesR") >= 0) ks.kesR = M.C1(K("kesR") / 1.1f); if (K("kieru") >= 0) { float a = K("kieru"); ks.akari = a > 7 ? 0 : 1 - M.Floor(M.C1(a / 6f) * 9) / 9f; if ((int)((a - dt) / .67f) != (int)(a / .67f) && a < 6) O("kesu", (int)(a / .67f) % 5, .3f); }
            float c = K("kuru"); if (c >= 0) { float w = K("ippo") >= 0 ? 600 - 30 * M.C1((K("ippo") - .1f) / .3f) : 600; kx = M.Lerp(900, w, M.C1(c / 2f)); Asi(c < 2, dt); } float s = K("saru"); if (s >= 0) { kx = 262 - s * 90; Asi(true, dt); } if (M.R() < dt * .5f) tb.Hana(M.R(0, E.VW), -4); if (K("tobu") is float j && j >= 0 && j < .7f) { hx = M.Lerp(330, 480, M.C1(j / .6f)); h.hop = 0; h.Do("tobu", 0); tobuY = M.Sin(M.C1(j / .6f) * M.PI) * 50; } else tobuY = 0;
        }
        float asiT, tobuY; void Asi(bool on, float dt) { if (on && (asiT += dt) > .36f) { asiT = 0; O("ki", 0, .5f); } }
        public override void Kaku()
        {
            ks.Kaku(); float g = SY(744);
            if (K("oku") >= 0) { float d = na == "ato2" ? 250 : 742, a = M.C1((K("oku") - .3f) * 5); Tubu.Akari(E.hikari, SX(d), SY(712), 40, E.C(0xa03850, .6f * a)); E.X(E.fg, E.Get("hana2"), SX(d), SY(712), a, a); }
            if (K("me") >= 0) { float a = K("tojiru"), o = a < 0 ? 1 : 1 - M.C1(a / .4f); float q = M.Fr(t * .3f); if (q > .93f) o = 0; float x = SX(892), y = SY(626); Tubu.Akari(E.fg, x + 8, y, 26, E.C(0xffb040, .25f * o)); for (int z = 0; z < 2; z++) { float hh = M.Floor(8 * o); if (hh >= 1) { E.Hako(x + z * 14, y - hh * .5f, 6, hh, E.C(0xffd070)); E.Hako(x + z * 14 + 2, y - hh * .5f, 1, hh, E.C(0x3a1408)); } } }
            if (K("ne") >= 0) { float a = M.C1(K("ne") / .8f); Tubu.Akari(E.fg, SX(870), SY(712), 60, E.C(0x58e0d0, .5f * a)); Tubu.Akari(E.hikari, SX(870), SY(712), 120, E.C(0x209088, a)); if (M.R() < .2f) tb.Kirari(SX(870), SY(706), E.C(0xa4f4e4), 24, 14); }
            if (K("kuru") >= 0 || K("toL") >= 0) { float y = SY(kb == 1 ? 730 : 744), x = SX(kx); bool aru = K("saru") >= 0 || K("kuru") >= 0 && K("kuru") < 2; string n_ = kb == 1 && K("saru") < 0 ? "KIb" : "KIs"; int f = aru ? (int)(t * 8) & 3 : 0; Tubu.Akari(E.hikari, x - 30, y - 20, 90, E.C(0xa07068, .9f)); if (kb == 0) Tubu.Suji(x - 30, y - 30, x - 130, y + 2, 30, 0xffe0c8, .8f); E.Hako(E.fg, x - 22, y - 3, 44, 5, E.C(0x05060f, .4f)); E.D(E.Get(n_ + f), x, y, E.SIRO, 0, 0, true); }
            float te_ = K("terasu"); if (te_ >= 0) { int[] X = { 549, 627, 732, 831 }; for (int q = 0; q < 4; q++) { float a = M.C1((te_ - q * .25f) * 2), x = SX(X[q]), y = SY(636); Tubu.Suji(x, y, x - 190 + M.Sin(t * .5f + q * 1.7f) * 120, SY(700), 26, 0xffb8e0, a); Tubu.Akari(E.fg, x, y, 18, E.C(0xffa0d8, .8f * a)); } } if (K("fune") >= 0 && K("mati") < 0) { int[] X = { 549, 627, 732, 831 }; for (int q = 0; q < 4; q++) Tubu.Akari(E.fg, SX(X[q]), SY(636), 16, E.C(0xff70c0, .35f + .25f * M.Sin(t * 1.3f + q))); }
            if (K("kobosu") >= 0) for (int q = 0; q < 9; q++) { float a = M.C1((K("kobosu") - q * .1f) * 6); E.X(E.fg, E.Get("ha" + q % 4), SX(456 - q * 21), SY(740 + q * 7 % 11), a, a); }
            h.y -= tobuY; h.Kaku(); h.y += tobuY; if (K("kago") >= 0 || K("tumu") >= 0) { float x = h.x + (h.flip ? -22 : 22); E.D(E.Get(na == "ato12" ? "kagoK" : "kago"), x, h.y + 2); if (na == "hajime") for (int q = 0; q < 3; q++) E.D(E.Get("hana0"), x - 5 + q * 5, h.y - 13 - q % 2 * 2); }
            if (K("hazusu") >= 0 && K("oku") < 0) { float a = M.Out(M.C1(K("hazusu") / .8f)); E.D(E.Get("hana2"), h.x + 16, h.y - 62 + 30 * a); Tubu.Akari(E.fg, h.x + 16, h.y - 62 + 30 * a, 30, E.C(0xff8080, .3f)); }
            if (K("kesL") >= 0 || K("kesR") >= 0) { } tb.Kaku(); ks.Mae(); KatariKaku();
        }
    }
}

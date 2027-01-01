// 物語の場面。台本と、人の動き。外（茶花の通り）では大きい姿、食堂の中では小さい姿
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Haizen
{
    /// <summary>場面の中の一人。c = k 紅、a 蒼、h ひなた、s 咲、m ひまり、l レオナ</summary>
    public sealed class Yaku { public char c; public float x, y, t, yuki = -1, v, iro = 1; public bool flip; public string u = "idle"; }

    /// <summary>台本を進める場面のもと。ev は「;」でつなぐ：!音、k&gt;480 歩く、k&gt;&gt;480 走る、k~ 左向き、k^ 右向き、k=joy2 かたち、ほかは名のある出来事</summary>
    public abstract class Hanasi : Bamen
    {
        protected Ku[] hon; protected int i = -1; protected float n, kuT, maT = 99, owari = -1; protected Ku ku; protected readonly Tubu tb = new Tubu(); protected readonly List<Yaku> hito = new List<Yaku>(); readonly Dictionary<string, float> koto = new Dictionary<string, float>();
        protected float K(string e) { float v; return koto.TryGetValue(e, out v) ? t - v : -1; } protected void O(string na, float p = 0, float v = 1, float at = 0) { app.pg.Oto(na, p, v, 0, at); }
        protected Yaku H(char c) { foreach (var q in hito) if (q.c == c) return q; return null; } protected Yaku Oku(char c, float x, float y, bool flip = false) { var q = H(c); if (q == null) hito.Add(q = new Yaku { c = c }); q.x = x; q.y = y; q.flip = flip; return q; }
        protected abstract void Owaru(); protected virtual void Koto(string e) { } protected virtual void Ugoku(float dt) { }
        protected void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; Owaru(); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) foreach (var e in ku.ev.Split(';')) Yaru(e); }
        void Yaru(string e)
        {
            if (e[0] == '!') { O(e.Substring(1)); return; } var q = e.Length > 1 && ">~^=".IndexOf(e[1]) >= 0 ? H(e[0]) : null; if (q == null) { koto[e] = t; Koto(e); return; }
            if (e[1] == '~') q.flip = true; else if (e[1] == '^') q.flip = false; else if (e[1] == '=') { q.u = e.Substring(2); q.t = 0; } else { bool ha = e[2] == '>'; q.yuki = float.Parse(e.Substring(ha ? 3 : 2), CultureInfo.InvariantCulture); q.flip = q.yuki < q.x; q.v = ha ? 190 : 74; q.u = ha ? "run" : "walk"; q.t = 0; }
        }
        float asi; public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; bool aru = false; foreach (var q in hito) { q.t += dt; if (q.yuki < 0) continue; float s = Math.Sign(q.yuki - q.x); q.x += s * q.v * dt; aru = true; if (s * (q.yuki - q.x) <= 0) { q.x = q.yuki; q.yuki = -1; q.u = "idle"; q.t = 0; } } if (aru && (asi += dt) > .2f) { asi = 0; O("asi", M.R(-2, 2), .35f); }
            tb.Susumu(dt); Ugoku(dt); if (owari >= 0) { owari += dt; return; } if (t > .3f && Katari.TobuOsu(te)) { O("osu"); owari = 0; Owaru(); return; }
            bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { float m = float.Parse(ku.ji, CultureInfo.InvariantCulture); if (maT > m || osu && maT > Math.Min(m > 7 ? 5 : .7f, m)) Tugi(); return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { O("erabu", 2, .7f); Tugi(); } }
        }
        protected void KatariKaku() { if (owari >= .6f) return; if (i < hon.Length && ku.kao != "") Katari.Kaku(ku.kao, ku.ji, n, kuT, i > 0 && hon[i - 1].kao != "" ? 9 : kuT, t); Katari.Tobasu(); }
        /// <summary>動きの名とこま数</summary>
        protected static Sp Koma(Yaku q, bool dai)
        {
            string p = q.c + (dai ? "B_" : "_"), u = q.u; int f = 0; if (u == "walk") f = (int)(q.t * 8) & 3; else if (u == "run") f = (int)(q.t * 13) & 3; else if (u == "idle") f = (int)(q.t * 2.4f) & 3; else if (u == "yubi") f = Math.Min(2, (int)(q.t * 8)); else if (u == "koe") f = Math.Min(3, (int)(q.t * 8)); else if (u == "yatta") f = Math.Min(2, (int)(q.t * 8)); else { Sp z; return E.S.TryGetValue(p + u, out z) ? z : E.Get(p + "idle0"); } Sp s; if (E.S.TryGetValue(p + u + f, out s)) return s; return E.Get(p + (u == "run" ? "walk" : "idle") + f);
        }
    }

    /// <summary>はじまり。かくれんぼの、終わり</summary>
    public sealed class Hajimari : Hanasi
    {
        static readonly Ku[] HON = {
            new Ku("", "2.4"),
            new Ku("k_wonder", "……だれも、いないね。", "k^"),
            new Ku("a_puzzled", "戸口に、まだ 花が ある。"),
            new Ku("hinata_smile", "みんな、まだ かくれてるの。\n『返事を しない』って、約束だから。", "h~"),
            new Ku("", "1.5", "!guu;k=shy2"),
            new Ku("a_tease", "紅の おなかが、\nさきに 返事したね。", "a~"),
            new Ku("saki_smile", "ふふっ。ひなたさん。\nおわりの 合図は、あるんですか？"),
            new Ku("hinata_wink", "あるよ。かくれんぼだもん。", "h=yubi"),
            new Ku("", "1.3", "h>505"),
            new Ku("hinata_laugh", "もう いいよーーっ！！", "yobu;h=koe;!yobu"),
            new Ku("", "2.0", "sin;k=idle;h=idle"),
            new Ku("to", "……もう、いいのかい。"),
            new Ku("", "3.6", "hiraku;k=surprise1;h=yatta"),
            new Ku("koe", "みんな、無事だね。……よし、朝ごはんだ！\nだけど、運ぶ 手が 足りないよ。", "k^;a^"),
            new Ku("k_cheer", "はいっ！　わたし、運ぶ！", "k=joy3"),
            new Ku("", ".9", "k>>1010"),
            new Ku("a_wry", "……まだ、どの お店かも\n聞いて ないのに。", "a^") };
        readonly Keshiki ks = new Keshiki(); int di; float dT; readonly List<Yaku> mati = new List<Yaku>();
        public Hajimari() { hon = HON; }
        public override void Hajime() { app.pg.Kyoku("hajime", 0); Oku('s', 372, 742); Oku('a', 408, 745); Oku('k', 440, 747); Oku('h', 548, 746, true); Oku('m', 612, 741, true); Oku('l', 640, 743, true); ks.waki = 300; ks.yoko = 20; Tugi(); }
        protected override void Owaru() { app.KaiwaOwari("hajime"); }
        protected override void Koto(string e) { if (e == "hiraku") { app.pg.Kyoku("hajime", 1); } }
        protected override void Ugoku(float dt)
        {
            ks.ageru = Keshiki.Tate ? 92 : 62; ks.Susumu(dt); if (M.R() < dt * .6f) tb.Hana(M.R(0, E.VW), -4); float y = K("yobu"); if (y >= 0 && y < .9f && M.R() < .4f) tb.Hana(M.R(0, E.VW), M.R(0, E.VH * .5f), 50);
            float h = K("hiraku"); if (h < 0) return; for (int k = 0; k < 2; k++) { if (h > k * .8f && ks.to[k] == 0) O("to", k * 2, .8f); if (h > k * .8f) ks.to[k] = M.C1((h - k * .8f) * 3); } if (di < 9 && h > .7f + di * .38f) { int s = di % 2; mati.Add(new Yaku { x = s == 0 ? 236 : 690, y = 712 + di % 3 * 4, flip = s == 1, yuki = (s == 0 ? 285 : 655) + (s == 0 ? -1 : 1) * (di / 2 * 26 - 40), v = 46, iro = di }); di++; if (di > 2) O("to", di % 5, .4f); }
            foreach (var q in mati) { q.t += dt; if (q.yuki < 0) continue; float s = Math.Sign(q.yuki - q.x); q.flip = s < 0; q.x += s * q.v * dt; if (s * (q.yuki - q.x) <= 0) q.yuki = -1; }
        }
        public override void Kaku()
        {
            float y = K("yobu"); if (y >= 0 && y < .8f) { E.dx = M.Floor(M.Sin(y * 70) * 3 * (1 - y / .8f)); } ks.Kaku(); foreach (var q in mati) { float x = ks.OX + q.x, Y = ks.OY + q.y; E.Hako(E.fg, x - 9, Y - 2, 18, 3, E.C(0x1a0e24, .35f)); E.D(E.Get("g" + (int)q.iro + (q.yuki >= 0 ? "w" + ((int)(q.t * 7) & 3) : "w1")), x, Y, E.SIRO, 0, 0, q.flip); }
            for (int k = 0; k < 2; k++) { float h = K("hiraku"); if (h < 0) E.D(E.Get("hana1"), ks.OX + (k == 0 ? 236 : 690), ks.OY + 712); }
            hito.Sort((a, b) => a.y.CompareTo(b.y)); foreach (var q in hito) { float x = ks.OX + q.x, Y = ks.OY + q.y; if (x < -60 || x > E.VW + 60) continue; E.Hako(E.fg, x - 13, Y - 2, 26, 3, E.C(0x1a0e24, .35f)); E.D(Koma(q, true), x, Y, E.SIRO, 0, 0, q.flip); } tb.Kaku(); ks.Mae(); E.dx = 0;
            if (y >= 0 && y < 1.4f) { float a = M.C1((1.4f - y) * 3), x = ks.OX + 505, Y = ks.OY + 690; for (int r = 0; r < 3; r++) { float q = M.Fr(y * 1.6f + r / 3f); E.D(E.Get("wa" + Math.Min(5, (int)(q * 6))), x, Y - 6, E.C(0xfff0c0, a * (1 - q))); } } KatariKaku();
        }
    }

    /// <summary>食堂の中の会話。お客さんは、うしろで食べている</summary>
    public class Kaiwa : Hanasi
    {
        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            ["ato1"] = new[] {
                new Ku("k_surprise", "わわっ、つぎつぎ 来る！\nだれが 何だっけ！？", "k=surprise1"),
                new Ku("a_tease", "奥の 席が もずくそば。\nぼうしの 子は、島バナナ。", "a>-4"),
                new Ku("k_wonder", "蒼、ぜんぶ 覚えてるの？", "k~"),
                new Ku("a_smile", "そばで 聞いて いれば、\n忘れないよ。"),
                new Ku("k_grin", "じゃあ、お皿は わたしが 三枚 持つ！", "k=joy2"),
                new Ku("a_relief", "うん。ふたりで、ちょうど いいね。") },
            ["ato2"] = new[] {
                new Ku("hinata_laugh", "おかわりっ！", "h=victory0;!okawari"),
                new Ku("k_surprise", "えっ、もう 食べたの！？", "k^;k=surprise1"),
                new Ku("hinata_grin", "ずーっと 走ってたんだもん。\nあたしの おなか、いま 底なし。", "h=idle"),
                new Ku("koe", "あっはっは！　食べる 子が いると、\n作る 手も 軽くなるねえ。", "k=idle"),
                new Ku("a_wry", "……つられて、\nみんなも 手を あげてる。", "a^") },
            ["ato3"] = new[] {
                new Ku("", "1.6", "m>62;l>88;!to"),
                new Ku("himari_gentle", "あの……。\n席は、空いて いますか？"),
                new Ku("k_cheer", "ひまり！　レオナ！　こっちこっち！", "k^;k=joy3"),
                new Ku("himari_shy", "では、わたしは 鶏飯を。", "k=idle"),
                new Ku("leona_shy", "……わたしも、同じ ものを。"),
                new Ku("himari_joy", "ふふ。レオナは、いつも そうです。"),
                new Ku("leona_sigh", "やれやれ。\n選ぶ 手間を、はぶいた だけです。") },
            ["ato4"] = new[] {
                new Ku("koe", "湯気が にげると、もったいないからね。\nここからは、ふたを するよ。", "futa"),
                new Ku("k_surprise", "中が、見えない！", "k=surprise1"),
                new Ku("a_puzzled", "出てきた ときに 見て おくか、\n……あとは、においかな。"),
                new Ku("saki_surprise", "あの、わたしも 何か お手伝いを――", "s>76"),
                new Ku("k_cheer", "咲ちゃんは、すわってて！\nいつも、手当て してくれるんだから。", "k^;k=joy2"),
                new Ku("saki_joy", "……はいっ。\nじゃあ、いただきます。") },
            ["ato5"] = new[] {
                new Ku("", "1.8", "nigiwau;!nigiwai"),
                new Ku("k_wonder", "にぎやかだね。", "k^"),
                new Ku("a_relief", "うん。……きのうは、\nだれの 声も しなかった。"),
                new Ku("", "1.6"),
                new Ku("koe", "町じゅうの 戸が 開いたよ！\nさあ、いちばんの 山だ！"),
                new Ku("k_cheer", "蒼、いくよ！", "k~;k=joy3"),
                new Ku("a_cheer", "うん。ひとりも、待たせない。", "a^") },
            // いちばん 食べていないのは、だれか
            ["ato6"] = new[] {
                new Ku("", "2.0", "suwaru;nigiwau"),
                new Ku("k_warm", "……みんな、食べてる。"),
                new Ku("a_relief", "……うん。"),
                new Ku("", "3.2", "neru"),
                new Ku("hinata_surprise", "……あれ。このふたり、\nまだ 何も 食べてない。", "h>-70"),
                new Ku("koe", "……しーっ。"),
                new Ku("", "2.4", "futatu;!deki"),
                new Ku("hinata_smile", "あたしが、とどける。", "h~") },
        };
        protected readonly string na; protected Heya hy; protected readonly int[] kao = new int[12]; readonly List<Mono> mono = new List<Mono>(); protected bool tate; protected bool[] sara = new bool[12];
        public Kaiwa(string na) { this.na = na; hon = HON[na]; }
        protected void Kumu() { hy = new Heya(new Ma(E.VW, E.VH)); tate = hy.ma.tate; }
        public override void Kawaru(float w0, float h0) { float a = hy.hi; Kumu(); hy.hi = a; }
        public override void Hajime()
        {
            int k = na[3] - '0'; Kumu(); hy.hi = k / 6f; app.pg.Kyoku(k == 6 ? "neru" : k >= 4 ? "mise2" : "mise1", 0); for (int i = 0; i < 12; i++) { kao[i] = k > 4 || i % 3 != 1 && i < 4 + k * 2 ? (i * 7 + k * 3) % 10 : -1; sara[i] = true; } for (int i = 0; i < 12; i++) for (int j = 0; j < i; j++) if (kao[i] >= 0 && kao[i] == kao[j]) kao[i] = -1;
            Oku('k', 26, 0); Oku('a', k == 1 ? -60 : -14, 2); if (k == 2) { Oku('h', 74, 0, true); } if (k == 3) { Oku('m', 300, 0, true); Oku('l', 330, 2, true); } if (k == 4) Oku('s', 200, 2, true); if (k == 6) { hito.Clear(); Oku('h', tate ? 150 : 90, 44, true); kao[2] = kao[3] = -1; sara[2] = sara[3] = false; kao[10] = 11 == 0 ? 0 : -1; kao[8] = 10; kao[4] = 12; kao[5] = 13; } Tugi();
        }
        protected override void Owaru() { app.KaiwaOwari(na); }
        protected override void Koto(string e) { if (e == "neru") { app.pg.Kyoku("neru", 1); } }
        protected override void Ugoku(float dt) { hy.Susumu(dt); }
        protected virtual void Futari(float x2, float x3, float y) { float n_ = K("neru"); E.D(E.bg, E.Get(n_ > 1.5f ? "NK" : "ks_idle" + ((int)(t * 2) & 1)), x2 + (n_ > 1.5f ? 9 : 4), y + (n_ > 1.5f ? M.Floor(M.Sin(t * 1.6f) * .9f + .5f) : 0), E.SIRO); E.D(E.bg, E.Get(n_ > 2.4f ? "NA" : "as_idle" + ((int)(t * 2.2f) & 1)), x3 - 9, y + (n_ > 2.4f ? M.Floor(M.Sin(t * 1.6f + .6f) * .9f + .5f) : 0), E.SIRO, 0, 0, true); }
        protected virtual int Sugata(int s) { int p = (int)(t * 1.3f + s * 1.7f); return p % 3 == 0 ? 4 : p % 7 == 1 ? 1 : 3; }
        protected virtual void Ue(Ma m) { if (K("futatu") >= 0) for (int q = 0; q < 2; q++) { float a = M.C1((K("futatu") - q * .5f) * 4); if (a > 0) { E.D(E.bg, E.Get("ry" + (20 + q)), m.KX(2 + q), m.dai - 3 - (1 - a) * 10, E.C(0xffffff, a)); Yuge(m.KX(2 + q), m.dai - 16); } } if (K("futa") >= 0) for (int q = 0; q < 3; q++) E.D(E.bg, E.Get("futa"), m.KX(1 + q), m.dai - 3 - M.Floor((1 - M.Out(K("futa") * 3 - q * .5f)) * 20), E.C(0xffffff, M.C1(K("futa") * 5 - q))); }
        protected void Yuge(float x, float y) { for (int j = 0; j < 2; j++) { float q = M.Fr(t * .55f + j * .5f); E.D(E.fg, E.Get("kemuri" + Math.Min(4, (int)(q * 5))), x + M.Sin(t * 2 + j * 3) * 3, y - q * 20, E.C(0xffffff, .5f * (1 - q))); } }
        protected void Heyakaku()
        {
            var m = hy.ma; hy.Yuka(); Ue(m); mono.Clear(); for (int i = 0; i < 6; i++) mono.Add(new Mono { k = 0, n = i, y = m.ty[i], x = m.tx[i] }); for (int s = 0; s < 12; s++) if (kao[s] >= 0) mono.Add(new Mono { k = 1, n = s, x = m.SX(s), y = m.ty[s / 2] - 27 }); foreach (var q in hito) mono.Add(new Mono { k = 2, o = q, x = m.cx + q.x, y = m.KY + 8 + q.y }); if (Aru) mono.Add(new Mono { k = 3, x = m.tx[1], y = m.ty[1] - 27.5f }); hy.Kazari(mono); mono.Sort(Mono.Kurabe);
            foreach (var q in mono) { if (q.k == 0) { hy.Tukue(q.n); for (int s = q.n * 2; s < q.n * 2 + 2; s++) if (kao[s] >= 0 && sara[s]) E.D(E.bg, E.Get("ry" + (s * 5 + 2) % 9), m.SX(s), m.ty[q.n] - 12); Nose(q.n, m); } else if (q.k == 1) Hito.K(kao[q.n], Sugata(q.n), q.x, q.y + 1); else if (q.k == 2) { var y = (Yaku)q.o; hy.Kage(q.x, q.y - 1); E.D(E.bg, Koma(y, false), q.x, q.y, E.SIRO, 0, 0, y.flip); } else if (q.k == 3) Futari(m.SX(2), m.SX(3), m.ty[1] - 26); else hy.KazariKaku(q); }
        }
        protected virtual bool Aru { get { return K("suwaru") >= 0; } } protected virtual void Nose(int i, Ma m) { }
        public override void Kaku()
        {
            Heyakaku(); float n_ = K("neru"); if (n_ > 1.5f) { var m = hy.ma; for (int j = 0; j < 2; j++) { float q = M.Fr(t * .3f + j * .5f); E.Moji(12, m.tx[1] + 2 + q * 10 + M.Sin(q * 6) * 3, m.ty[1] - 62 - q * 20, "z", E.C(0xffffff, M.C1(1.6f - q * 1.6f)), 9, 0, E.C(0x1a0e24, M.C1(1.6f - q * 1.6f) * .8f)); } } float g = K("nigiwau"); if (g >= 0 && na == "ato5") for (int s = 0; s < 12; s++) if (kao[s] >= 0 && M.Fr(t * .35f + s * .37f) < .3f) { float q = M.Fr(t * .35f + s * .37f) / .3f; E.Moji(12, hy.ma.SX(s) + 8, hy.ma.ty[s / 2] - 66 - q * 8, "♪", E.C(0xffe97c, 1 - q * .6f), 9, 0, E.C(0x4a1438, 1 - q * .6f)); } tb.Kaku(); KatariKaku();
        }
    }

    /// <summary>結び。二人の前に、皆の一皿</summary>
    public sealed class Musubi : Kaiwa
    {
        static readonly Ku[] H2 = {
            new Ku("", "3.4", "yuge"),
            new Ku("k_wonder", "……ん。\n……いい におい。", "okiK"),
            new Ku("a_puzzled", "……これ。\nだれも、頼んで ないよ。", "okiA"),
            new Ku("", "2.0", "miru"),
            new Ku("hinata_laugh", "おまちどおさま！", "h=victory0;!okawari"),
            new Ku("", "2.6", "sizuka"),
            new Ku("k_warm", "……蒼。せーの、で。"),
            new Ku("a_smile", "うん。"),
            new Ku("", "8.5", "itadaki") };
        public Musubi() : base("ato6") { hon = H2; } bool koeta;
        public override void Hajime() { Kumu(); hy.hi = 1; app.pg.Kyoku("neru", 1); int[] z = { 0, 1, -1, -1, 12, 13, 2, 3, 10, 7, 8, 9 }; for (int i = 0; i < 12; i++) { kao[i] = z[i]; sara[i] = true; } Oku('h', tate ? 20 : 92, tate ? 96 : 76, true); Basho(); Tugi(); }
        void Basho() { var q = H('h'); var m = hy.ma; q.x = m.tx[1] + 78 - m.cx; q.y = m.ty[1] - 6 - m.KY - 8; } public override void Kawaru(float a, float b) { base.Kawaru(a, b); Basho(); }
        protected override void Koto(string e) { if (e == "okiK" || e == "okiA") O("erabu", 3, .4f); if (e == "itadaki") { app.pg.Kyoku("musubi", 0); O("itadaki", 0, 1); tb.Hajike(hy.ma.tx[1], hy.ma.ty[1] - 40, 26, 90); } }
        protected override void Owaru() { app.Musunda(); app.Dai(); app.Oeru(); } protected override bool Aru { get { return true; } }
        protected override void Ugoku(float dt) { hy.Susumu(dt); float a = K("itadaki"); if (a > .8f && !koeta) { koeta = true; O("nigiwai", 0, .9f); for (int s = 0; s < 12; s++) if (kao[s] >= 0) tb.Hajike(hy.ma.SX(s), hy.ma.ty[s / 2] - 50, 5, 60); } if (a > 0 && M.R() < dt * 9) tb.Hana(M.R(0, E.VW), -4); }
        protected override int Sugata(int s) { float a = K("itadaki"); if (a < 0) return K("miru") >= 0 ? (int)(t * .9f + s * .6f) % 5 == 0 ? 1 : 0 : (int)(t * .8f + s * .7f) % 4 == 0 ? 1 : 0; return a < .7f ? 1 : a < 2.2f ? 2 : base.Sugata(s); }
        protected override void Futari(float x2, float x3, float y)
        {
            float a = K("itadaki"), k = K("okiK"), b = K("okiA"); string s = a > 2.4f ? ((int)(t * 4) & 1) == 0 ? "ks_joy2" : "ks_idle0" : a >= 0 && a < .8f ? "NK" : k >= 0 ? K("miru") is float v && v >= 0 && v < 2.4f ? "ks_surprise1" : "ks_idle" + ((int)(t * 2) & 1) : "NK", z = a > 2.4f ? ((int)(t * 3.4f) & 1) == 0 ? "as_joy2" : "as_idle0" : a >= 0 && a < .8f ? "NA" : b >= 0 ? "as_idle" + ((int)(t * 2.2f) & 1) : "NA";
            E.D(E.bg, E.Get(s), x2 + (s == "NK" && a < 0 ? 9 : 4), y); E.D(E.bg, E.Get(z), x3 - 9, y, E.SIRO, 0, 0, true);
        }
        protected override void Ue(Ma m) { } protected override void Nose(int i, Ma m) { if (i != 1) return; for (int q = 0; q < 2; q++) { E.D(E.bg, E.Get("ry" + (20 + q)), m.SX(2 + q), m.ty[1] - 12); Yuge(m.SX(2 + q), m.ty[1] - 24); } }
        public override void Kaku()
        {
            Heyakaku(); float a = K("itadaki"); var m = hy.ma; Tubu.Akari(E.fg, m.tx[1], m.ty[1] - 30, 120, E.C(0xffc070, .10f + .03f * M.Sin(t * 1.3f))); tb.Kaku(); if (a >= .7f) { var s = E.Get("k_wa"); float k = M.Back(M.C1((a - .7f) / .4f)) * (1 - M.In((a - 2.6f) / .5f)); if (k > 0) E.X(s, m.cx, tate ? E.VH * .30f : 70, k, k); }
            if (a > 4) E.Hako(0, 0, E.VW, E.VH, E.C(0xfff4e0, .86f * M.C1((a - 4) / 2f))); if (a > 5) { var s = E.Get("daiji"); float f = M.C1((a - 5) / 1f), sc = Math.Min(1, (E.VW - 8) / s.w); E.X(E.fg, s, E.VW * .5f, E.VH * .5f - 60, sc, sc, 0, E.C(0xffffff, f)); } KatariKaku();
        }
    }
}

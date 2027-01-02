// 物語の場面。朝の作業場（はじまり・面のあと）と、夕方のふもと（結び）
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Raji
{
    /// <summary>三ノ宮先生の作業場の絵。横は 640×360、縦は 400×880 の絵から切る</summary>
    public static class Sagyouba
    {
        public static bool Tate { get { return E.VW < 600; } } public static float OX { get { return M.Floor((E.VW - (Tate ? 400 : 640)) * .5f); } } public static float OY { get { return (Tate ? Math.Max(E.VH - 880, Math.Min(0, E.VH - 800)) : E.VH - 360) - M.Floor(age + .5f); } } public static float age;      // age = 話している間、景色を すこし上げる
        public static void Kaku(string na = "garage")
        {
            var p = E.Get(na + (Tate ? "T" : "Y")); float x = OX, y = OY, w = Tate ? 400 : 640; E.Hako(E.bg, 0, 0, E.VW, E.VH, E.C(na == "garage" ? 0x2c1a1c : 0x241a4c)); if (x > 0) { E.D(E.bg, p, x, y, E.SIRO, 0, 0, true); E.D(E.bg, p, x + w * 2, y, E.SIRO, 0, 0, true); } E.D(E.bg, p, x, y); { float h = na == "garage" || !Tate ? Tate ? 880 : 360 : 880; if (y + h < E.VH) E.Hako(E.bg, 0, y + h, E.VW, E.VH - y - h, E.C(na == "garage" ? 0x6c6678 : 0x3c2c50)); }
            if (y > 0) { E.Hako(E.bg, 0, y - 1, E.VW, 2, E.C(na == "garage" ? 0x1a0e14 : 0x241a4c)); for (float i = y - 18; na == "garage" && i > -18; i -= 18) E.Hako(E.bg, 0, i, E.VW, 1, E.C(0x1a0e14)); }
        }
        public static void Kage(float x, float y, float r) { E.Hako(E.bg, M.Floor(x - r), M.Floor(y - 2), r * 2, 3, E.C(0x14101e, .38f)); E.Hako(E.bg, M.Floor(x - r + 3), M.Floor(y - 3), r * 2 - 6, 5, E.C(0x14101e, .25f)); }
    }

    /// <summary>場面の中の一人。c = k 紅、a 蒼、t たまりん、s 三ノ宮先生、c 咲</summary>
    public sealed class Hito { public char c; public float x, y, t, yuki = -999, v; public bool flip; public string u = ""; }

    /// <summary>台本を進める場面のもと。ev は「;」でつなぐ：!音、k>+40 歩く（いまの所から）、k~ 左向き、k^ 右向き、k=joy2 かたち、ほかは名のある出来事</summary>
    public abstract class Hanasi : Bamen
    {
        protected Ku[] hon; protected int i = -1; protected float n, kuT, maT = 99, owari = -1; protected Ku ku; protected readonly Tubu tb = new Tubu(); protected readonly List<Hito> hito = new List<Hito>(); readonly Dictionary<string, float> koto = new Dictionary<string, float>();
        protected float K(string e) { float v; return koto.TryGetValue(e, out v) ? t - v : -1; } protected void O(string na, float p = 0, float v = 1, float at = 0) { app.pg.Oto(na, p, v, 0, at); }
        protected Hito H(char c) { foreach (var q in hito) if (q.c == c) return q; return null; } protected Hito Oku(char c, float x, float y, bool flip = false) { var q = H(c); if (q == null) hito.Add(q = new Hito { c = c }); q.x = x; q.y = y; q.flip = flip; return q; }
        protected virtual float Age { get { return 0; } } public override void Hajime() { Sagyouba.age = 0; } protected abstract void Owaru(); protected virtual void Koto(string e) { } protected virtual void Ugoku(float dt) { }
        protected void Tugi() { i++; if (i >= hon.Length) { if (owari < 0) { owari = 0; Owaru(); } return; } ku = hon[i]; n = 0; kuT = 0; if (ku.kao == "") maT = 0; if (ku.ev != null) foreach (var e in ku.ev.Split(';')) Yaru(e); }
        void Yaru(string e) { if (e[0] == '!') { O(e.Substring(1)); return; } var q = e.Length > 1 && ">~^=".IndexOf(e[1]) >= 0 ? H(e[0]) : null; if (q == null) { koto[e] = t; Koto(e); return; } if (e[1] == '~') q.flip = true; else if (e[1] == '^') q.flip = false; else if (e[1] == '=') { q.u = e.Substring(2); q.t = 0; } else { q.yuki = q.x + float.Parse(e.Substring(2), CultureInfo.InvariantCulture); q.flip = q.yuki < q.x; q.v = 62; q.u = "walk"; q.t = 0; } }
        float asi; public override void Susumu(float dt, ref Te te)
        {
            t += dt; kuT += dt; maT += dt; bool aru = false; foreach (var q in hito) { q.t += dt; if (q.yuki < -900) continue; float s = Math.Sign(q.yuki - q.x); q.x += s * q.v * dt; aru = true; if (s * (q.yuki - q.x) <= 0) { q.x = q.yuki; q.yuki = -999; q.u = ""; q.t = 0; } } if (aru && (asi += dt) > .24f) { asi = 0; O("asi", M.R(-2, 2), .3f); }
            Sagyouba.age = M.Tikaku(Sagyouba.age, i >= 0 && i < hon.Length && ku.kao != "" ? Age : 0, 3.2f, dt); tb.Susumu(dt); Ugoku(dt); if (owari >= 0) { owari += dt; return; } if (t > .3f && Katari.TobuOsu(te)) { O("osu"); owari = 0; Owaru(); return; }
            bool osu = (te.kettei || te.osu) && kuT > .12f; if (ku.kao == "") { float m = float.Parse(ku.ji, CultureInfo.InvariantCulture); if (maT > m || osu && maT > Math.Min(m > 6 ? 5 : .7f, m)) Tugi(); return; } Katari.Okuru(ref n, ku.ji, ku.kao, dt, app.pg); if (osu) { if (n < ku.ji.Length) n = ku.ji.Length; else { O("erabu", 2, .7f); Tugi(); } }
        }
        protected void KatariKaku() { if (owari >= .6f) return; if (i >= 0 && i < hon.Length && ku.kao != "") Katari.Kaku(ku.kao, ku.ji, n, kuT, i > 0 && hon[i - 1].kao != "" ? 9 : kuT, t); Katari.Tobasu(); }
        protected void HitoKaku(Hito q)
        {
            float x = Sagyouba.OX + q.x, y = Sagyouba.OY + q.y; string u = q.u, n; bool fl = q.flip; int w = (int)(q.t * 7), ma = (int)(q.t * 2.4f); switch (q.c)
            {
                case 's': n = u == "walk" ? "h_s_aruku" + (w & 3) : u == "naosu" ? "h_s_naosu" + (w & 3) : u == "" ? "h_s_tatu" : "h_s_" + u; break; case 'c': n = u == "walk" ? "h_c_aruku" + (w & 3) : u == "" ? "h_c_tatu" : "h_c_" + u; break;
                case 't': if (u == "walk" || u == "") { n = (u == "walk" ? fl ? "h_t_left" : "h_t_right" : "h_t_front") + ((u == "walk" ? w : ma) & 3); fl = false; } else if (u == "yoko") { n = (fl ? "h_t_left" : "h_t_right") + (ma & 3); fl = false; } else if (u == "cheer") { n = "h_t_cheer" + (w & 1); y -= M.Abs(M.Sin(q.t * 8)) * 7; } else if (u == "usiro") n = "h_t_back" + (ma & 3); else n = "h_t_" + u; break;
                default: n = "h_" + q.c + "_" + (u == "walk" ? "walk" + (w & 3) : u == "" ? "idle" + (ma & 3) : u); break;
            }
            Sagyouba.Kage(x, y, 13); E.D(E.Get(n), x, y, E.SIRO, 0, 0, fl);
        }
        protected void KurumaKaku(int n, float x, float y, int s, bool fl, bool akari = false) { x += Sagyouba.OX; y += Sagyouba.OY; Sagyouba.Kage(x, y, 9); E.D(Dai.Kuruma(n, s), x, y, E.SIRO, 0, 0, fl); if (akari) Tubu.Akari(E.hikari, x + (fl ? -14 : 14), y - 6, 18, E.C(0x506870)); }

        static Ku[] L(params Ku[] k) { return k; } static Ku Q(string kao, string ji, string ev = null) { return new Ku(kao, ji, ev); }
        public static readonly Dictionary<string, Ku[]> HON = new Dictionary<string, Ku[]>
        {
            ["hajime"] = L(
                Q("", "1.4"),
                Q("t_joy", "せんせい、おはよう！", "t=cheer"),
                Q("t_surprise", "……わ。ほねだけだ。", "t=yoko;t~"),
                Q("s_smile", "おはよう。山を登る、きみたちの足だ。\n昼までに 組み上げる。", "s=mite"),
                Q("k_surprise", "昼まで！？　部品、ぜんぜん\nついてないよ！", "k=surprise1"),
                Q("s_normal", "部品は、ゆうべ 町の人たちが\n仕上げてくれた。", "k=;s="),
                Q("s_ponder", "……取りに行く足が、足りなくてね。", "s=yubi"),
                Q("", "3.0", "narabu;t=yoko;t^"),
                Q("t_joy", "ちっちゃい！\nじゅうにだい、いる！", "t=cheer"),
                Q("a_surprise", "先生。この子たちは……？", "t=;s="),
                Q("s_serious", "四角の ドローンから 外した、\n古い制御装置だ。"),
                Q("s_think", "命令を 待つことしか、できなかった。\nだから、命令を 外した。"),
                Q("s_confident", "いまは、好きに走る。", "hasiru;s=ok"),
                Q("", "1.5"),
                Q("a_wry", "……まっすぐ、\n壁に ぶつかりましたけど。", "s="),
                Q("s_calm", "好きに走るのと、たどりつくのは、\n別の話だ。導いて やってくれ。"),
                Q("t_kiri", "ぼくが、たいちょう！", "t=cheer;!fue"),
                Q("k_grin", "じゃあ あたしは、道を ひらく役！", "k=joy3"),
                Q("a_smile", "私は、ささえる役を。", "k=;t=")),
            ["ato1"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("t_joy", "せんせい。この子たち、なまえは？", "t=yoko;t~"),
                Q("s_normal", "一号から、十二号だ。", "s="),
                Q("a_wry", "……そのままですね。"),
                Q("t_kiri", "いちごう！　にごう！　さんごう……！", "t=cheer"),
                Q("k_warm", "ぜんぶ、呼ぶんだ。", "k=joy2")),
            ["ato2"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("t_question", "じゅうにごう、\nアンテナ まがってる。", "t=yoko;t^"),
                Q("s_ponder", "落として、曲げた。……直すか？", "s="),
                Q("t_question", "……ううん。これで いい。"),
                Q("t_joy", "とおくからでも、\nじゅうにごうって わかるもん。", "t=cheer"),
                Q("s_smile", "……そうか。", "t=")),
            ["ato3"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("s_think", "……庭に、穴が 空いているんだが。", "s="),
                Q("k_surprise", "あたしじゃ ないよ！？", "k=surprise1"),
                Q("t_surprise", "ぼくでも ないよ！？", "t=jump0"),
                Q("a_wry", "ほったのは、この子たち。\nほらせたのは、ふたりです。", "t=;k="),
                Q("k_tehe", "……埋めて きます。", "k=shy1")),
            ["ato4"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("k_wonder", "音、しないね。こわれてる？", "k=;s="),
                Q("s_calm", "回っている。……静かだろう。"),
                Q("s_smile", "山の 生きものを、\n起こしたくなくてね。"),
                Q("a_relief", "……先生の、そういう所。\n町の人は、知ってるのかな。"),
                Q("s_surprise", "……つぎの部品だ。", "s=mite")),
            ["ato5"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("t_joy", "ゆげの うえ、ふわふわ してた！\nぼくも のりたい！", "t=cheer"),
                Q("k_joy", "あたしも！", "k=joy3"),
                Q("a_cool", "紅が 乗ったら、\n湯気のほうが つぶれるよ。"),
                Q("k_serious", "……どういう 意味かな？", "k^;k="),
                Q("s_think", "計算しようか。", "s=mite"),
                Q("k_surprise", "しないで！", "k~;k=surprise1")),
            ["ato6"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("t_question", "せんせい。いす、ふたりぶんだよ。", "t=yoko;t~"),
                Q("s_normal", "紅と、蒼の席だ。", "s="),
                Q("t_surprise", "……ぼくは？"),
                Q("s_calm", "きみと 私は、ふもとで 待つ。"),
                Q("", "1.6", "t="),
                Q("t_question", "……うん。")),
            ["ato7"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("t_question", "せんせい。\nまつのって、どうやるの？", "t=yoko;t~"),
                Q("s_think", "……むずかしい質問だ。", "s="),
                Q("s_serious", "待たされるのは、つらい。\nいつ 終わるか、知らされないからな。"),
                Q("s_smile", "待つのは、ちがう。\n帰ってくると 知っている者の、仕事だ。"),
                Q("t_kiri", "しごと……！", "t=jump0"),
                Q("k_warm", "うん。だから、ちゃんと 帰るね。", "k=joy2;t=")),
            ["ato8"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("s_normal", "ライトだ。夜の山は、暗い。", "s="),
                Q("a_puzzled", "出るのは、昼ですよね？"),
                Q("s_worry", "……念のためだ。"),
                Q("t_question", "せんせい、しんぱい？", "t=yoko;t~"),
                Q("s_surprise", "……念の、ためだ。", "s=mite")),
            ["ato9"] = L(
                Q("", "1.9", "kuru"), Q("", "1.3", "tuku"),
                Q("s_surprise", "……ターボ？\n設計図に、こんな筒は 無いぞ。", "s="),
                Q("t_kiri", "ぼく、かいた！", "t=cheer"),
                Q("a_surprise", "ほんとだ。図面の はしに、\nクレヨンで……。"),
                Q("k_cheer", "採用！　採用でしょ、先生！", "k=joy3"),
                Q("s_resolve", "…………採用だ。", "s=ok;k=")),
            ["ato10"] = L(
                Q("", "1.9", "kuru"), Q("", "1.5", "tuku"),
                Q("a_puzzled", "先生。最後のねじは、\nなにの部品なんですか？", "s="),
                Q("s_confident", "それは、走りだしてからの\nお楽しみだ。", "s=yubi"),
                Q("t_joy", "できた！　できたーっ！", "t=cheer"),
                Q("k_joy", "みんな、ありがとう！", "k=joy3;s=;orei"),
                Q("", "2.2")),
            ["musubi"] = L(
                Q("", "1.6"),
                Q("k_smile", "行ってくるね、たまりん。", "k=joy2"),
                Q("t_question", "……うん。", "t=yoko;t^"),
                Q("t_kiri", "ぼく、ちゃんと まてるよ。\nしごと だもん。"),
                Q("a_dream", "夕飯までには、帰るから。"),
                Q("", "3.4", "yuu;!maku"),
                Q("t_question", "……まだかな。", "t=usiro"),
                Q("s_calm", "まだだ。"),
                Q("", "1.4"),
                Q("t_question", "せんせい。"),
                Q("t_question", "ここに いるよって、\nどうやったら みえるかな。", "t=yoko;t~"),
                Q("s_smile", "……きみなら、どうする。隊長。"),
                Q("", "1.2", "t="),
                Q("t_kiri", "じゅうにだい、ならんで！", "t=cheer;!fue;narabu2"),
                Q("", "8.4", "akari;t=usiro"),
                Q("", "6.2", "yama"),
                Q("t_surprise", "……あ。"),
                Q("", "3.2", "mieta;t=cheer"),
                Q("", "60", "dai"))
        };
    }

    /// <summary>作業場の会話。とどいた部品を、先生が組みつける</summary>
    public class Kaiwa : Hanasi
    {
        protected readonly string na; protected int bike; float tukuT = 9; protected bool deteru; public Kaiwa(string na) { this.na = na; hon = HON[na]; bike = na == "hajime" ? 0 : na == "musubi" ? 9 : Math.Min(9, int.Parse(na.Substring(3)) - 1); }
        static bool Tate { get { return Sagyouba.Tate; } } readonly float[] kx = new float[12], kd = new float[12]; protected float kakaru = -1; int atatta; float korT;
        float Saki(int n) { return Tate ? 40 + n * 29 : 150 + n * 31; } float KY { get { return Tate ? 676 : 275; } }
        protected virtual void Narabe() { if (Tate) { Oku('s', 78, 618); Oku('t', 262, 634, true); Oku('k', 316, 626, true); Oku('a', 360, 622, true); } else { Oku('s', 236, 258); Oku('t', 424, 262, true); Oku('k', 474, 258, true); Oku('a', 516, 260, true); } }
        public override void Kawaru(float w0, float h0) { Narabe(); for (int k = 0; k < 12; k++) if (deteru) kx[k] = Saki(k); }
        protected override float Age { get { return Tate ? 44 : 0; } } bool tuketa; public override void Hajime() { base.Hajime(); app.pg.Kyoku(na == "ato6" || na == "ato7" || na == "musubi" ? "yuu" : "hajime", 0); Narabe(); if (na == "musubi") Zenin(); Tugi(); }
        protected void Zenin() { deteru = true; for (int k = 0; k < 12; k++) { kx[k] = Saki(k); kd[k] = 1; } }
        protected override void Owaru() { app.KaiwaOwari(na); }
        protected override void Koto(string e)
        {
            if (e == "kuru" || e == "narabu") { deteru = true; kakaru = e == "kuru" ? 0 : -1; for (int k = 0; k < 12; k++) { kx[k] = (Tate ? 420 : 660) + (e == "kuru" ? k : 11 - k) * 24; kd[k] = -1; if (e == "narabu") { kx[k] = -20 - (11 - k) * 24; kd[k] = 1; } } H('s').u = e == "kuru" ? "motu" : H('s').u; O("hasiru", 0, .6f); }
            else if (e == "tuku") { H('s').u = "naosu"; H('s').t = 0; kakaru = -1; for (int k = 0; k < 3; k++) O("tuti", k, .7f, k * .22f); }
            else if (e == "hasiru") { korT = 0; atatta = 1; O("hasiru", 0, .6f); } else if (e == "orei") for (int k = 0; k < 12; k++) O("deru", k % 5, .4f, k * .08f);
        }
        protected override void Ugoku(float dt)
        {
            tukuT += dt; float q = K("tuku"); if (q > .72f && !tuketa) { tuketa = true; bike = Math.Min(9, bike + 1); Tuita(); }
            if (deteru && atatta == 0) for (int k = 0; k < 12; k++) { float s = Saki(k), v = (k == 11 ? 190 : 250) * dt; if (M.Abs(kx[k] - s) > v) { kd[k] = Math.Sign(s - kx[k]); kx[k] += kd[k] * v; } else { kx[k] = s; if (kakaru < 0 || k > 2) kd[k] = 1; } }
            if (atatta > 0) { korT += dt; float w = E.VW - Sagyouba.OX - 12; for (int k = 0; k < 12; k++) { kx[k] += kd[k] * (k == 11 ? 90 : 150) * dt; if (kx[k] > w && kd[k] > 0) { kd[k] = -1; tb.Kemuri(Sagyouba.OX + w, Sagyouba.OY + KY - 5); O("dame", k % 4, .4f); } } if (korT > 2.6f) atatta = 0; }
        }
        void Tuita() { tukuT = 0; O("kumi"); H('s').u = ""; var b = BP; for (int k = 0; k < 16; k++) tb.Kirari(b[0], b[1] - 40, E.C(k % 2 == 0 ? 0xffe97c : 0xffffff), 44, 30); }
        float[] BP { get { return new[] { Sagyouba.OX + (Tate ? 168 : 332), Sagyouba.OY + (Tate ? 606 : 256) }; } }
        public override void Kaku() { E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x808080)); Bamen1(); tb.Kaku(); KatariKaku(); }
        protected void Bamen1()
        {
            Sagyouba.Kaku(); var b = BP; E.Hako(E.bg, b[0] - 58, b[1] - 3, 120, 5, E.C(0x14101e, .4f)); E.D(E.Get("bike" + bike), b[0], b[1], E.SIRO, 0, tukuT < .3f ? (int)(230 * (1 - tukuT / .3f)) : 0);
            hito.Sort((x, y) => x.y.CompareTo(y.y)); foreach (var q in hito) HitoKaku(q);
            if (deteru) for (int k = 11; k >= 0; k--) { bool ugo = atatta > 0 || M.Abs(kx[k] - Saki(k)) > 1; float o = K("orei"), u = o > k * .08f && o < k * .08f + .4f ? M.Sin((o - k * .08f) / .4f * M.PI) * 12 : 0; KurumaKaku(k + 1, kx[k], KY - u, ugo ? (int)(kx[k] / 3) & 1 : 0, kd[k] < 0); if (kakaru >= 0 && k == 1) E.D(E.Get("kago3"), Sagyouba.OX + kx[1], Sagyouba.OY + KY - 14); }
        }
    }

    /// <summary>結び。見送って、ふもとで 待つ</summary>
    public sealed class Musubi : Kaiwa
    {
        public Musubi() : base("musubi") { } bool yuu; float yT = -1, daT = -1; readonly Hito[] k2 = new Hito[0]; bool Tate { get { return Sagyouba.Tate; } } int tuita; protected override float Age { get { return !yuu ? base.Age : Tate ? 122 : 66; } }
        protected override void Narabe() { if (!yuu) { base.Narabe(); return; } if (Tate) { Oku('s', 96, 716); Oku('t', 196, 726); Oku('c', 300, 714, true); } else { Oku('s', 120, 304); Oku('t', 196, 312); Oku('c', 548, 304, true); } }
        protected override void Koto(string e) { if (e == "yuu") yT = 0; else if (e == "dai") { daT = 0; O("musubi"); } else if (e == "akari") { app.pg.Kyoku("yuu", 1); tuita = 0; } else if (e == "mieta") { app.pg.Kyoku("yuu", 2); O("tuita", 0, .6f); } else if (e == "narabu2") { O("hasiru", 0, .5f); } else base.Koto(e); }
        float X2(int k) { float s = Tate ? 36 + k * 30 : 232 + k * 25, n = K("narabu2"); if (n < 0) { float[] p = { .1f, .62f, .25f, .8f, .5f, .95f, .35f, .7f, .15f, .88f, .45f, .56f }; return (Tate ? 20 : 150) + p[k] * (Tate ? 360 : 380) + M.Floor(M.Sin(t * .7f + k * 2) * 12); } return M.Lerp((Tate ? 20 : 150) + k * 8, s, M.IO(M.C1(n / (k == 11 ? 1.6f : 1.1f)))); }
        float Y2(int k) { return Tate ? 758 + k % 2 * 4 : 332 + k % 2 * 4; } float Tk(int k) { return .6f + k * .42f + (k == 11 ? 1.3f : 0); }
        protected override void Ugoku(float dt)
        {
            if (!yuu) base.Ugoku(dt); if (yT >= 0) { yT += dt; if (!yuu && yT > 1.2f) { yuu = true; hito.Clear(); Narabe(); app.pg.Kyoku("yuu", 0); } } if (daT >= 0) { daT += dt; if (daT > 7.5f && owari < 0) { owari = 0; Owaru(); } } float a = K("akari"); while (a >= 0 && tuita < 12 && a > Tk(tuita)) { O("akari", KAI[tuita], .7f); tuita++; }
        }
        static readonly int[] KAI = { 0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28 };
        public override void Susumu(float dt, ref Te te) { base.Susumu(dt, ref te); if (daT > 2 && owari < 0 && (te.osu || te.kettei)) { owari = 0; Owaru(); } }
        protected override void Owaru() { app.Musunda(); app.Oeru(); }
        // 山の道。(x, y) は、ふもとの絵の中
        float[] Miti(float k) { float[] p = Tate ? new float[] { 196, 352, 232, 396, 176, 434, 246, 474, 150, 516, 214, 548 } : new float[] { 372, 96, 412, 128, 346, 158, 428, 188, 322, 216, 396, 240 }; float s = M.C1(k) * 5; int q = Math.Min(4, (int)s); s -= q; return new[] { M.Lerp(p[q * 2], p[q * 2 + 2], s), M.Lerp(p[q * 2 + 1], p[q * 2 + 3], s) }; }
        public override void Kaku()
        {
            if (!yuu) { E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x808080)); Bamen1(); tb.Kaku(); }
            else
            {
                float a = K("akari"), yo = M.C1((t - 20) / 30f) * .3f; if (a >= 0) yo = Math.Max(yo, M.C1(a / 5) * .62f); E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.Mix(0x808080, 0x1c2448, yo)); Sagyouba.Kaku("fumoto"); for (int k = 0; k < 12; k++) KurumaKaku(k + 1, X2(k), Y2(k), 0, false); hito.Sort((x, y) => x.y.CompareTo(y.y)); foreach (var q in hito) HitoKaku(q);
                float yoru = yo * .9f; E.Hako(0, 0, E.VW, E.VH, E.C(0x141c48, yoru * .55f)); float ox = Sagyouba.OX, oy = Sagyouba.OY;
                for (int k = 0; k < 12 && a >= 0; k++) { float q = a - Tk(k); if (q < 0) continue; float s = k == 11 && q < .8f ? ((int)(q * 13) & 1) : M.C1(q * 4), x = ox + X2(k), y = oy + Y2(k) - 7; float mx = ox + (Tate ? 200 : 380), my = oy + (Tate ? 470 : 176); for (int j = 0; j < 14; j++) { float u = j / 14f, v = (j + 1) / 14f, ex = (mx - x) * .9f, ey = my - y, al = (1 - u) * (1 - u) * s; E.Sen(E.fg, x + ex * u, y + ey * u, x + ex * v, y + ey * v, 3 + u * 24, E.C(0xffc860, .30f * al), 200); E.Sen(E.fg, x + ex * u, y + ey * u, x + ex * v, y + ey * v, 1 + u * 9, E.C(0xffe8a8, .34f * al), 200); E.Sen(E.hikari, x + ex * u, y + ey * u, x + ex * v, y + ey * v, 4 + u * 30, E.C(0xa07830, .5f * al), 255); } Tubu.Akari(E.hikari, x, y, 30, E.C(0xc8a860, s)); E.X(E.Get("hikari16"), x, y, 1.1f, 1.1f, 0, E.C(0xffe8a8, .8f * s), 255); E.Hako(x - 1, y - 1, 3, 3, E.C(0xffffff, s)); }
                float b = K("yama"); if (b >= 0) { float g = b < 2.6f ? b * .075f : b < 4.8f ? .195f : .195f + (b - 4.8f) * .05f; var p = Miti(g); float s = M.C1(b * 2), m = K("mieta"); if (m >= 0 && m < 1.3f) s = (int)(m / .22f) % 2 == 0 ? 1.4f : 0; float x = ox + p[0], y = oy + p[1]; Tubu.Akari(E.hikari, x, y, 20, E.C(0xc8a870, s)); E.X(E.Get("hikari16"), x, y, .9f * s, .9f * s, 0, E.C(0xffcc68, M.C1(s) * .9f), 255); if (s > 0) E.Hako(M.Floor(x), M.Floor(y), 2, 2, E.C(0xffffff, M.C1(s))); }
                tb.Kaku(); if (daT > .8f) { float q = M.C1((daT - .8f) / 1.6f); E.D(E.fg, E.Get(Tate ? "daiji2" : "daiji"), M.Floor(E.VW * .5f), Tate ? M.Floor(E.VH * .12f) : 26, E.C(0xffffff, q)); }
            }
            if (yT >= 0 && yT < 2.4f) E.Hako(0, 0, E.VW, E.VH, E.C(0x0a0818, M.C1(1.25f - M.Abs(yT - 1.2f)))); if (daT < 0) KatariKaku();
        }
    }
}

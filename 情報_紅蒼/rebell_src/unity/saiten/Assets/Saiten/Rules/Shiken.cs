using System;
using System.Collections;
using System.Collections.Generic;

namespace Saiten
{
    using B = Kyohei.B;

    /// <summary>順に進む台本。float を返せばその秒だけ待ち、Func&lt;bool&gt; なら本当になるまで待ち、別の台本を返せばそれを先に済ませる</summary>
    public sealed class Suji
    {
        readonly Stack<IEnumerator> st = new Stack<IEnumerator>(); float wait; Func<bool> until; public bool Owari { get { return st.Count == 0; } }
        public void Hajime(IEnumerator e) { st.Clear(); wait = 0; until = null; if (e != null) st.Push(e); } public void Yame() { Hajime(null); } public void Isogu() { wait = 0; }
        public void Tick(float dt)
        {
            if (st.Count == 0) return; if (wait > 0) { wait -= dt; if (wait > 0) return; } if (until != null) { if (!until()) return; until = null; }
            for (int g = 0; g < 60 && st.Count > 0; g++) { var e = st.Peek(); if (!e.MoveNext()) { if (st.Count > 0 && st.Peek() == e) st.Pop(); continue; } var c = e.Current; if (c is float f) { wait = f; return; } if (c is Func<bool> q) { if (q()) continue; until = q; return; } if (c is IEnumerator n) { st.Push(n); continue; } return; }
        }
    }

    /// <summary>
    /// 一夜の台本。宿直 → 問一 → 問二 → 問三 → 問四 → 最終問題 → 夜明け。
    /// main が物語、kyo が巨人のふるまい。どの問からでも始められる（やり直し・続きから）
    /// </summary>
    public sealed partial class Shiken
    {
        public readonly Sekai w; Ugoki u { get { return w.u; } } Otoko o { get { return w.o; } } readonly Suji main = new Suji(), kyo = new Suji(); /// <summary>いまの段：0 宿直（始まりの場面） 1 問一 2 問一の後（機兵） 3 問二 4 問三 5 問四 6 最終 7 夜明け</summary>
        public int dan = -1; public float makeT, t; float dt; /// <summary>段を始めた回数と、その時に前の段からとぎれずに来たか（見える側が、残りの光や破片を消すのに使う）</summary>
        public int kaisu; public bool tsudzuki; /// <summary>場面を飛ばす合図</summary>
        public bool skip; static readonly object Kitto = new object(); /// <summary>いま、場面を飛ばせるか</summary>
        public bool Tobaseru { get { return w.bamen && tobi != null; } } /// <summary>「この問だけ、やさしく」の間の、もとのむずかしさ（-1 = なし）。つぎの問へ進むと、もどす</summary>
        public int moto = -1;
        /// <summary>行き先の印（世界）。無ければ mato = null</summary>
        public Func<V3> mato; public bool owatta; public int mitsuke; public readonly HashSet<string> ara = new HashSet<string>();
        public Shiken(Sekai w) { this.w = w; w.ex = this; AraOku(); }

        // ---------- 進める ----------
        public void Tick(float g, float real) { dt = g; t += g; if (makeT > 0) { makeT += real; return; } if (skip && w.bamen && tobi != null) { var f = tobi; tobi = null; skip = false; main.Hajime(f()); } skip = false; main.Tick(w.bamen ? real : g); kyo.Tick(g); if (w.bamen) return; Hitorigoto(g); }
        Func<IEnumerator> tobi;
        /// <summary>場面。飛ばした時は ato だけを動かす。どちらでも、最後に ato が動く</summary>
        IEnumerator Bamen(IEnumerator e, Action ato, Func<IEnumerator> tsugi)
        {
            w.bamen = true; w.Dayori("{\"k\":\"bamen\",\"on\":1}"); tobi = () => Owaru(ato, tsugi, true); yield return e; tobi = null; yield return Owaru(ato, tsugi, false);
        }
        IEnumerator Owaru(Action ato, Func<IEnumerator> tsugi, bool tobashita) { w.Dayori("{\"k\":\"bamen\",\"on\":0" + (tobashita ? ",\"tobi\":1" : "") + "}"); w.o.muku = false; ato?.Invoke(); w.bamen = false; if (tobashita) w.kame.Kiru(); if (tsugi != null) yield return tsugi(); }
        /// <summary>せりふを言い、読み終わるまで待つ</summary>
        object Iu(string who, string s, float sec = 0) { w.Iu(who, s, sec); return w.iuT + 0.15f; }
        static object F(Func<bool> f) { return f; }
        void Hint(string id) { if (hintzumi.Add(id) || w.nanido == 0) w.Dayori("{\"k\":\"hint\",\"id\":\"" + id + "\"}"); } readonly HashSet<string> hintzumi = new HashSet<string>(); void HintKesu() { w.Dayori("{\"k\":\"hint\"}"); }
        void Toi(int n, string s) { w.Dayori("{\"k\":\"toi\",\"n\":" + n + ",\"t\":\"" + s + "\"}"); }

        // ---------- 段を始める ----------
        /// <summary>段 n を、はじめの形にして始める。tsuzuki = 前の段から、とぎれずに来た</summary>
        public void Hajime(int n, bool tsuzuki = false)
        {
            if (moto >= 0 && n != dan) { w.nanido = moto; moto = -1; } dan = n; kaisu++; tsudzuki = tsuzuki; makeT = 0; owatta = false; hitoT = 0; hitoN = 0; mato = null; kyo.Yame(); main.Yame(); tobi = null; skip = false; w.bamen = false; w.buki = true; w.mokuhyo = true; w.kimeta = null; w.jikan = w.jikanTo = 1; w.tomari = 0; w.hibi = 1; w.yoyuMax = w.nanido == 0 ? 8 : w.nanido == 1 ? 5 : 3; w.yoyu = w.yoyuMax; w.kime = null; o.muku = false; o.akuHeri = w.nanido == 0 ? 0.55f : w.nanido == 1 ? 1 : 1.35f; w.c.nagasa = w.nanido == 0 ? 22 : w.nanido == 1 ? 15 : 12; w.tai.tsuyosa = w.nanido == 0 ? 0.65f : w.nanido == 1 ? 1 : 1.4f; w.tai.utsu = true; w.kame.matoK = 0; w.fukki = null; if (!tsuzuki) { w.KeshikiModosu(); if (n > 0) Na(1); }
            w.Dayori("{\"k\":\"dan\",\"n\":" + n + ",\"y\":" + w.yoyu + ",\"m\":" + w.yoyuMax + "}"); if (!tsuzuki) { w.tai.Kesu(); w.c.Kaesu(); foreach (var q in w.kyu) { q.on = false; q.koware = q.id.StartsWith("hiza") ? n >= 2 && q.id == Hizakeri : q.id == "atama" ? n >= 5 : q.id == "kata" ? n >= 6 : false; q.hiraku = q.hirakuTo = q.koware ? 1 : 0; q.en = -1; q.nokori = 0; q.kowareT = 9; foreach (var b in q.byo) b.choku = -1; } w.Naka(n == 3); }
            switch (n) { case 0: main.Hajime(Shigyo()); break; case 1: main.Hajime(Mon1(tsuzuki)); break; case 2: main.Hajime(Mon1b(tsuzuki)); break; case 3: main.Hajime(Mon2(tsuzuki)); break; case 4: main.Hajime(Mon3(tsuzuki)); break; case 5: main.Hajime(Mon4(tsuzuki)); break; case 6: main.Hajime(Mon5(tsuzuki)); break; case 7: main.Hajime(Kohyo()); break; }
        }
        IEnumerator Tsugi(int n, bool tsuzuki) { Hajime(n, tsuzuki); yield break; }
        /// <summary>題の画面：西の浜に立つ人の背と、海に立つ、まだ眠っている巨人</summary>
        public void Dai() { moto = -1; Hajime(-1); w.mokuhyo = false; w.buki = false; u.Oku(HAJI, 0); u.tobira = u.tobiraTo = u.hashigo = u.hashigoTo = 0; w.me = 0; w.atamaMe = 1; w.koware = 0; w.ake = 0; w.mon = false; w.hana = -1; w.KeshikiModosu(); w.machi = 0.55f; Mawasu(0.5f); Oku(DAI0, Mt.PI); o.Engi("taiki", 1, 0, 0, 1, 1); w.bamen = true; main.Hajime(DaiE()); }
        static readonly V3 DAI0 = new V3(1.0f, 0, 113); IEnumerator DaiE() { float x = 0; while (true) { x += dt; float q = MathF.Sin(x * 0.13f), r = MathF.Sin(x * 0.09f + 1); Cam(0, o.p + new V3(1.15f + 0.18f * q, 0.62f + 0.05f * r, 4.7f), o.p + new V3(0.35f, 3.55f, -5), 60); yield return 0; } }
        /// <summary>成績表の数を、つづきからの時に、もとへもどす</summary>
        public void Kiroku(float t, int ochita, int kaeshi, int utareta, string[] id) { w.kiroku = t; w.ochita = ochita; w.kaeshi = kaeshi; w.utareta = utareta; ara.Clear(); foreach (var s in w.shikake) if (s.shu == "ara") { s.sumi = Array.IndexOf(id, s.id) >= 0; if (s.sumi) ara.Add(s.id); } mitsuke = ara.Count; }
        string Hizakeri = "hizaL"; int hizaI = 1;
        /// <summary>人だけを置く</summary>
        void Oku(V3 p, float yaw, int bone = -1) { o.Oku(p, yaw); o.bone = bone; o.saigo = new Otoko.Ashiba { ok = true, bone = bone, l = w.a.In(bone, p), n = V3.up, yaw = yaw }; w.kame.Muku(yaw); w.kame.Tobu(); w.Dayori("{\"k\":\"oita\"}"); }
        /// <summary>画面に出さずに、巨人の時計だけを進める（やり直しの時、姿勢を作る）</summary>
        void Mawasu(float sec) { for (float x = 0; x < sec; x += 1 / 60f) { u.Tsuzuki(); u.Tick(1 / 60f); u.koto.Clear(); } }

        // ---------- 負け（巨人の「納品」） ----------
        public void Make(string wake) { if (makeT > 0) return; makeT = 0.001f; w.bamen = false; w.Dayori("{\"k\":\"make\",\"d\":" + dan + ",\"w\":\"" + wake + "\"}"); }

        // ---------- ひとり言の、手がかり ----------
        float hitoT; int hitoN; string[] hito; float[] hitoS; Func<bool> hitoOk; /// <summary>しばらく進まない時に、手がかりを言う</summary>
        void Tegakari(Func<bool> ok, params object[] q) { hitoOk = ok; hitoT = 0; hitoN = 0; int n = q.Length / 2; hito = new string[n]; hitoS = new float[n]; for (int i = 0; i < n; i++) { hitoS[i] = Convert.ToSingle(q[i * 2]); hito[i] = (string)q[i * 2 + 1]; } }
        void Hitorigoto(float g) { if (hito == null || w.nanido == 2) return; if (hitoOk != null && !hitoOk()) return; hitoT += g; if (hitoN < hito.Length && hitoT > hitoS[hitoN] * (w.nanido == 0 ? 0.6f : 1) && w.iuT < 0) { w.Iu("h", hito[hitoN]); hitoN++; } }

        // ---------- 荷の粗（かくれた減点。チョークで印をつける） ----------
        public static readonly string[][] ARA = {
            new[] { "hizume", "蹄のボルトが、一本足りない。……数えたのは、だれかな。" }, new[] { "shippo", "馬の角に、ねじが三種類。一つに、そろえなさい。" }, new[] { "yunomi", "湯のみが置いてある。ここで飲むには、熱すぎるよ。" }, new[] { "keiki", "針が、目盛りの外を指している。測れない物を、計器とは言わない。" },
            new[] { "kura", "帯に、書きおきが留めてある。『中身は、だれにも言わないこと』。……書いてしまったね。" }, new[] { "hata", "旗の竿に、荷札が付いている。『品名、防波堤』。……旗のある防波堤は、初めて見たよ。" }, new[] { "kabuto", "角に、札が貼ってある。『天地無用』。……いま、ひっくり返すところだよ。" } };
        void AraOku()
        {
            Ara(0, B.MaeR3, new V3(11, 4.5f, 23), new V3(0, 0.1f, 1)); Ara(1, B.Atama, new V3(4.43f, 93.25f, 42.70f), new V3(-0.744f, 0.42f, -0.52f), 2); Ara(4, B.Koshi, new V3(-1.5f, 73.1f, 2.9f), new V3(0, 0.06f, 1), 2, true); Ara(5, B.Yari, new V3(14, 100, 15), new V3(0, 0, 1)); Ara(6, B.Kabuto, new V3(4.75f, 109.35f, -2.35f), new V3(-0.807f, 0.313f, -0.5f), 2);
            AraNaka(2, Kikan.YUNOMI + new V3(0, 0.16f, 0), new V3(-0.8f, 0.6f, 0)); AraNaka(3, Kikan.KEIKI, V3.right);
        }
        void Ara(int i, B b, V3 rest, V3 n, float oki = 8, bool nuno = false)
        {
            n = n.Unit; var ob = rest - Kyohei.Rest[(int)b]; var s = new Shikake { id = ARA[i][0], shu = "ara", bone = (int)b, l = ob, n = n, chikaku = 17, omomi = -0.05f }; float L = oki + 6; foreach (var m in w.a.men) if (m.bone == (int)b && m.sou == Atari.SOTO && m.Ray(ob + n * oki, -n, ref L, Atari.MARUGOTO, out int t)) { s.l = ob + n * (oki - L) + m.n[t] * 0.06f; s.n = nuno ? n : m.n[t]; } int k = i; s.atatta = () => AraMitsuke(s, k); w.shikake.Add(s);
        }
        void AraNaka(int i, V3 p, V3 n) { var s = new Shikake { id = ARA[i][0], shu = "ara", bone = Atari.JI, l = p, n = n.Unit, chikaku = 15, omomi = -0.05f, naka = true, on = false }; s.atatta = () => AraMitsuke(s, i); w.shikake.Add(s); }
        public void AraMitsuke(Shikake s, int i) { s.sumi = true; ara.Add(s.id); mitsuke++; w.Iu("h", ARA[i][1]); w.Dayori("{\"k\":\"ara\",\"n\":" + mitsuke + ",\"id\":\"" + s.id + "\"}"); w.Ev("s_ara", s.P(w.a)); }

        // ---------- 出来事を聞く ----------
        public Action<int, int, V3> kyoKoto; public Action<string, Saiten.Choku.Mato, int> tenKoto; int senN, enN;
        public void Kyo(int k, int i, V3 p) { kyoKoto?.Invoke(k, i, p); }
        public void Ten(string k, Saiten.Choku.Mato m, int n)
        {
            tenKoto?.Invoke(k, m, n); if (k == "sen" && m.byo != null && senN++ == 0) w.Iu("h", "二点で、線。"); if (k == "en") { Hint("tsuku"); if (enN++ == 0) w.Iu("h", "三点で、円。……うん。中心は、ここだ。"); } if (k == "chigau") w.Iu("h", "おしい。中心が、ずれたね。"); if (k == "sasaru" && n == 1 && m.byo != null) Hint("nage3");
        }
        public bool Wakaru(V3 p, float r) { return (o.p - p).Len < r; }
        bool Asi(int b) { return b >= (int)B.MaeR0 && b <= (int)B.MaeL3 || b == (int)B.TanaR || b == (int)B.TanaL; }
        bool Noru(int b, B from, B to) { return b >= (int)from && b <= (int)to; }
    }
}

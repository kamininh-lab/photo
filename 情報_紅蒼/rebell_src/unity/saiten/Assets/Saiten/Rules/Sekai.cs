using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>チョークが当たる仕掛け（鋲と機兵のほか）。荷の粗、歯車の止め、灯など</summary>
    public sealed class Shikake { public string id, shu; public int bone = -1; public V3 l, n; public bool on = true, sumi, naka; /// <summary>この近さ（m）に入った時だけ、ねらえる。0 なら、いつでも</summary>
        public float chikaku; public float omomi, hikaru; public Action atatta; public V3 P(Atari a) { return a.Out(bone, l); } }

    /// <summary>
    /// 遊びの世界。巨大騎兵・採点する人・チョーク・急所・機兵・カメラを、1 コマずつ順に進める。
    /// 画面も音も知らない。起きた事は koto へ、ページに知らせる事は dayori へ積む
    /// </summary>
    public sealed partial class Sekai
    {
        public readonly Kyohei k; public readonly Ugoki u; public readonly Atari a; public readonly Otoko o; public readonly Choku c; public readonly KiheiTai tai; public readonly Kame kame; public readonly List<Kyusho> kyu = new List<Kyusho>(); public readonly List<Shikake> shikake = new List<Shikake>(); public readonly Otoko.Sen[] sen = new Otoko.Sen[2]; public int nSen;
        /// <summary>腹の中（機関室）にいる。遊びの秒。時の進み（1 = ふつう）。当たった時の、ごく短い止め</summary>
        public bool naka; public float time, jikan = 1, jikanTo = 1, tomari; float jikanT;
        /// <summary>むずかしさ 0 やさしい 1 ふつう 2 むずかしい。余裕（たいりょく）</summary>
        public int nanido = 1, yoyu = 5, yoyuMax = 5; public float UKE { get { return nanido == 0 ? 0.36f : nanido == 1 ? 0.26f : 0.19f; } } /// <summary>かわした後、払いに当たらない秒</summary>
        public float YOKE { get { return nanido == 0 ? 0.90f : nanido == 1 ? 0.66f : 0.50f; } }
        /// <summary>場面（操作を止める）。操作はできるが、武器は使わせない時は buki = false</summary>
        public bool bamen, buki = true, mokuhyo; public Te te;
        // 数える物（成績表）
        public int ochita, kaeshi, utareta, nageta; public float kiroku;
        /// <summary>起きた事。k の頭：o 人 / u 巨人 / c チョーク / k 機兵 / s 世界</summary>
        public struct Koto { public string k; public V3 p, q; public float v; public int i; } public readonly List<Koto> koto = new List<Koto>(); public void Ev(string k, V3 p, float v = 1, V3 q = default, int i = 0) { if (k == "c_sasaru" || k == "s_furi" || k == "k_tama_kabe" || k == "s_chokuKihei") tai?.Oto(p); koto.Add(new Koto { k = k, p = p, v = v, q = q, i = i }); }
        public readonly List<string> dayori = new List<string>(); public void Dayori(string js) { dayori.Add(js); }
        static string Q(string s) { return s.Replace("\\", "\\\\").Replace("\"", "\\\""); }
        /// <summary>せりふ。w: h 本人 / k 巨大騎兵 / s 小さな機兵 / n 地の文</summary>
        public void Iu(string w, string t, float sec = 0) { if (sec <= 0) sec = 1.3f + t.Length * 0.095f; iuT = sec; if (w == "k") { iuK = t; iuKt = time; } dayori.Add("{\"k\":\"iu\",\"w\":\"" + w + "\",\"t\":\"" + Q(t) + "\",\"s\":" + sec.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture) + "}"); }
        public float iuT; /// <summary>巨人が最後に言った事と、その時（自動の遊び役が聞く）</summary>
        public string iuK = ""; public float iuKt = -9;

        public Sekai()
        {
            k = new Kyohei(); u = new Ugoki(); a = new Atari(u, k); o = new Otoko(u, a); c = new Choku(a, o); tai = new KiheiTai(this); kame = new Kame(this); c.doko = m => m.m == Choku.M.Kihei ? tai.k[m.i].Mune : shikake[m.i].P(a); c.atatta = Atatta; KyushoTsukuru();
        }
        /// <summary>巨人の顔（見る所）</summary>
        public V3 KyoKao { get { return u.At(Kyohei.B.Kabuto, new V3(0, 99, 5)); } }
        public Kyusho K(string id) { foreach (var q in kyu) if (q.id == id) return q; return null; }

        // ---------- 急所を置く ----------
        void KyushoTsukuru()
        {
            for (int s = 0; s < 2; s++) { float g = s == 0 ? 1 : -1; kyu.Add(new Kyusho(a, s == 0 ? "hizaR" : "hizaL", s == 0 ? Kyohei.B.MaeR1 : Kyohei.B.MaeL1, new V3(11 * g, 22.3f, 11.3f), new V3(0, -0.20f, -0.98f), 2.35f, true).Tasu(0).Tasu(120).Tasu(240)); }
            kyu.Add(new Kyusho(a, "atama", Kyohei.B.Atama, new V3(0, 93.6f, 45.3f), V3.up, 2.55f, false).Tasu(20).Tasu(140).Tasu(260).Tasu(75, 0.68f, false).Tasu(205, 1.22f, false).Tasu(318, 0.62f, false));
            var kt = new Kyusho(a, "kata", Kyohei.B.UdeR0, Kyohei.KATA, Kyohei.KATA_N, 1.95f, true).Tasu(0).Tasu(120).Tasu(240); kt.mawaru = 0.85f; kyu.Add(kt);
            // 兜：てっぺんの急所と、左右の角・前立ての三点（どれも、てっぺんから同じ長さ）
            { var q = new Kyusho(a, "kabuto", Kyohei.B.Kabuto, new V3(0, 108.0f, -0.6f), V3.up, 7.5f, false, 0.3f); kyu.Add(q); float D = 0; for (int s = -1; s <= 1; s += 2) { var b = Omote(q, new V3(6.0f * s, 109, 0.0f), V3.up); D += (b.l - q.l).Len * 0.5f; } float lo = 110.0f, hi = 112.2f; Byo m = null; for (int i = 0; i < 16; i++) { if (m != null) q.byo.Remove(m); float y = (lo + hi) * 0.5f; m = Omote(q, new V3(0, y, 1.0f), new V3(0, 0, -1)); if ((m.l - q.l).Len < D) lo = y; else hi = y; } q.todoku = 5.0f; q.zaR = 1.75f; }
            foreach (var q in kyu) q.on = false; KikanTsukuru();
        }
        /// <summary>鋲を、場所をじかに決めて足す（兜の三点）</summary>
        Byo Omote(Kyusho q, V3 rest, V3 n) { n = n.Unit; var ob = rest - Kyohei.Rest[q.bone]; var b = new Byo { k = q, hon = true, l = ob, n = n, r = q.R }; float L = 9; foreach (var m in a.men) if (m.bone == q.bone && m.Ray(ob + n * 4, -n, ref L, Atari.MARUGOTO, out int t)) { b.l = ob + n * (4 - L) + m.n[t] * 0.08f; b.n = m.n[t]; } q.byo.Add(b); return b; }

        // ---------- 1 コマ ----------
        /// <summary>dt = ほんとうの秒。lx・ly = 見回した角（ラジアン）</summary>
        public void Tick(ref Te t, float lx, float ly, float dt)
        {
            if (tomari > 0) { tomari -= dt; kame.Tick(dt, lx, ly); return; }
            if (jikanT > 0) { jikanT -= dt; if (jikanT <= 0) jikanTo = 1; } jikan = Mt.Damp(jikan, jikanTo, jikanTo < jikan ? 0.03f : 0.09f, dt); float g = dt * jikan; time += g; iuT -= dt; if (mokuhyo && !bamen) kiroku += dt; if (bamen || kime != null) { bool sk = false; t = new Te { camYaw = t.camYaw, tobu = sk }; } if (!buki) { t.nage = t.nageJ = t.tsuku = t.tsukuJ = false; } te = t; t.camYaw = kame.yaw;
            ex?.Tick(g, dt); u.Tsuzuki(); u.Tick(g); fune.Tick(g); if (naka) NakaTick(g); foreach (var q in kyu) q.Tick(g); Kouho(); if (o.j != Otoko.J.Ochita && !bamen) c.Nerau(kame.pos, kame.mae, naka); else c.aru = false;
            o.yokeru = YOKE; Sousa(ref t, g); o.Tick(ref t, g); if (naka && !bamen && kime == null) ki.Tome(o); Hakobu(); Kime(g); c.Tick(g); nSen = c.Sen(sen); c.tomeru = o.j == Otoko.J.Suberu; Noseru(ref t); tai.Tick(g); Tsukeru(); Fumareru(); Harawareru(); Yarareru(); Otosu(ref t, dt); Tochuu(g); Hirou(); kame.miru = t.me && !bamen; kame.Tick(dt, lx, ly);
        }

        // ---------- ねらう相手 ----------
        void Kouho()
        {
            var l = c.kouho; l.Clear(); foreach (var q in kyu) if (q.on && !q.koware && q.mieru && q.hirakuTo <= 0) foreach (var b in q.byo) if (b.on) l.Add(new Choku.Mato { m = Choku.M.Byo, byo = b, bone = q.bone, l = b.l, n = b.n, omomi = 0.10f });
            foreach (var h in tai.k) if (h.ikiteru && h.j != Kihei.J.Tobu) l.Add(new Choku.Mato { m = Choku.M.Kihei, i = h.id, bone = -1, omomi = h.j == Kihei.J.Tame ? 0.22f : 0.06f }); for (int i = 0; i < shikake.Count; i++) { var s = shikake[i]; if (s.on && !s.sumi && (s.chikaku <= 0 || (s.P(a) - o.Mune).Len < s.chikaku)) l.Add(new Choku.Mato { m = Choku.M.Shikake, i = i, bone = s.bone, l = s.l, n = s.n, omomi = s.omomi }); }
            foreach (var q in kui) { if (q.naka != naka) continue; var p = a.Out(q.bone, q.l); bool aru = false; foreach (var h in c.hon) if ((h.s == Choku.S.Sasaru || h.s == Choku.S.Tobu) && (c.P(h.to) - p).Len < 0.6f) aru = true; if (!aru) l.Add(new Choku.Mato { m = Choku.M.Men, bone = q.bone, l = q.l, n = -V3.fwd, omomi = 0.10f }); }
        }
        void Atatta(Choku.Mato m, V3 p) { if (m.m == Choku.M.Kihei) { var h = tai.k[m.i]; tai.Itai(h, 1, (h.p - o.p).Ground, 4.2f); Ev("s_chokuKihei", p, 1, default, m.i); } else if (m.m == Choku.M.Shikake) { var s = shikake[m.i]; s.hikaru = 1; Ev("s_shikake", p, 1, default, m.i); s.atatta?.Invoke(); } }

        // ---------- 操作 ----------
        float tsukuTame; public Func<bool> tobuMae; void Sousa(ref Te t, float dt)
        {
            if (t.nageJ && Modoreru) { o.saigo = mae; maeOk = hikui = false; o.HajimeModoru(); Ev("s_sukui", o.Mune, 1, o.Saigo); t.nageJ = false; } tsukuTame -= dt; if (t.tsukuJ) tsukuTame = 0.28f; if (t.nageJ && !sukui && o.j != Otoko.J.Ochita && o.j != Otoko.J.Modoru) { if (c.Nageru()) nageta++; } if (tsukuTame > 0) { var q = AkiKyusho(); if (q != null) { tsukuTame = 0; Kimeru(q); return; } if (o.j == Otoko.J.Tatsu || o.j == Otoko.J.Kawasu && o.jt > 0.24f || o.j == Otoko.J.Tsuku && o.jt > o.tsukuLen * 0.78f) { tsukuTame = 0; o.HajimeTsuku(Muki(t), 0.42f); Ev("s_furi", o.Mune); } }
            if (o.ukeru && t.tobuJ) t.tobuJ = false;
        }
        /// <summary>突く向き。近くの機兵へ、すこし寄せる</summary>
        V3 Muki(in Te t) { V3 w = t.Len > 0.2f ? (V3.Dir(t.camYaw) * t.y + V3.Dir(t.camYaw + Mt.PI / 2) * t.x).Unit : o.Mae; float best = 1e9f; V3 r = w; foreach (var h in tai.k) { if (!h.ikiteru) continue; var d = h.p - o.p; if (MathF.Abs(d.y) > 2 || d.Flat > 5.5f) continue; float s = d.Flat * (1.6f - V3.Dot(d.Ground.Unit, w)); if (V3.Dot(d.Ground.Unit, w) > -0.2f && s < best) { best = s; r = d.Ground.Unit; } } return r; }
        /// <summary>コンパスの突きが、機兵に当たったか</summary>
        void Tsukeru() { if (o.j != Otoko.J.Tsuku || o.tsukuAtari || o.jt < o.tsukuLen * 0.30f || o.jt > o.tsukuLen * 0.72f) return; bool hit = false; foreach (var h in tai.k) { if (!h.ikiteru) continue; var d = h.p - o.p; if (d.Flat > 3.1f || MathF.Abs(d.y) > 1.8f || V3.Dot(d.Ground.Unit, o.tsukuD) < 0.45f && d.Flat > 1.1f) continue; tai.Itai(h, 1, o.tsukuD, 4.5f); Ev("s_tsuki", h.Mune, h.ikiteru ? 1 : 2, o.tsukuD); hit = true; } if (hit) { o.tsukuAtari = true; tomari = 0.055f; } }

        // ---------- 線に、のる ----------
        /// <summary>この線は、いまの場所からのれるか（下りか、ゆるい坂だけ）</summary>
        bool Saka(in Otoko.Sen s) { V3 A = a.Out(s.ab, s.a), B = a.Out(s.bb, s.b), d = B - A; float L = d.Len; if (L < 5) return false; float k = V3.Dot(o.p + V3.up * 1.2f - A, d) / (L * L); if (k > 0.5f) d = -d; return d.y / L < 0.42f; }
        void Noseru(ref Te t)
        {
            if (nSen == 0 || o.j == Otoko.J.Suberu || o.j == Otoko.J.Engi || kime != null) return; bool sora = o.j == Otoko.J.Tobu && o.v.y < 5 && o.jt > 0.06f && o.noruna <= 0, chi = o.j == Otoko.J.Tatsu && (t.tobuJ || t.ukeJ) || o.j == Otoko.J.Noboru && t.tobuJ; if (!sora && !chi) return; for (int i = 0; i < nSen; i++) { if (!Saka(sen[i])) { if (chi && Chikai(sen[i], 2.2f)) Ev("s_kyuzaka", o.p); continue; } if (o.Noru(sen[i], sora ? 1.9f : 2.6f)) { Ev("s_noru", o.p); return; } }
        }
        bool Chikai(in Otoko.Sen s, float r) { V3 A = a.Out(s.ab, s.a), d = a.Out(s.bb, s.b) - A, q = o.p + V3.up * 1.2f; float k = Mt.Clamp(V3.Dot(q - A, d) / MathF.Max(d.Sq, 0.01f), 0, 1); return (A + d * k - q).Len < r; }

        // ---------- とどめ（コンパスを刺して、紅い円をかく） ----------
        public Kyusho kime; public float kimeT; V3 kL; Q4 kQ; int kN, kSide; /// <summary>急所を突き終えた</summary>
        public Action<Kyusho> kimeta; public const float KIME = 1.62f;
        Kyusho AkiKyusho() { foreach (var q in kyu) if (q.on && q.Aki) { float d = (q.C + q.N * 0.6f - o.Mune).Len; if (d < q.todoku) return q; } return null; }
        public bool Tsukeru(Kyusho q) { return q.on && q.Aki && (q.C + q.N * 0.6f - o.Mune).Len < q.todoku; }
        public void Kimeru(Kyusho q) { kime = q; kimeT = 0; kN = 0; kL = a.In(q.bone, o.j == Otoko.J.Noboru ? o.cTen + o.cN * Otoko.NOBORI - o.cU * 1.12f : o.Mi); var f = -o.cN; var rq = o.j == Otoko.J.Noboru ? Q4.Basis(V3.Cross(o.cU, f).Unit, o.cU, f) : Q4.Yaw(o.yaw); kQ = Ki(q.bone, rq); o.Engi("en", 1.5f, 0.30f, 0.16f, 2, 1); o.muku = true; o.mukiQ = rq; o.p = a.Out(q.bone, kL); q.nokori = 99; jikanTo = 1; kSide = 0; Ev("s_kime", o.Mune); }
        Q4 Ki(int bone, Q4 q) { return Atari.Ugoku(bone) && bone < Atari.JI ? u.G[bone].Inv * q : q; } Q4 So(int bone, Q4 q) { return Atari.Ugoku(bone) && bone < Atari.JI ? u.G[bone] * q : q; }
        void Kime(float dt)
        {
            var q = kime; if (q == null) return; kimeT += dt; V3 N = q.N, C = q.C + N * 0.42f; var f = MathF.Abs(N.y) > 0.75f ? a.OutD(q.bone, q.W) : V3.up; f = (f - N * V3.Dot(f, N)).Unit; var R = V3.Cross(N, f).Unit; var Qk = Q4.Basis(R, N, f); var P = C - Qk * new V3(0.617f, 0, 0) - N * 0.02f; float s = Mt.Step(0, 0.30f, kimeT); var p0 = a.Out(q.bone, kL); o.p = V3.Lerp(p0, P, s) + N * (MathF.Sin(s * Mt.PI) * 1.3f); o.mukiQ = Q4.Mix(So(q.bone, kQ), Qk, s); o.bone = q.bone; o.v = V3.zero; o.yaw = (Qk * V3.fwd).Ground.Sq > 0.05f ? (Qk * V3.fwd).Yaw : o.yaw;
            if (kN == 0 && kimeT >= 0.30f) { kN = 1; tomari = 0.09f; Ev("s_sasu", C, 1, N); } if (kN == 1 && kimeT >= 1.20f) { kN = 2; q.Kowasu(); c.Kaesu(); tomari = 0.10f; Ev("s_hajike", C, 1, N); } if (kSide == 0) { kSide = 1; var e = C + N * 4.4f + R * 4.6f; if (a.Ray(C + N * 1.5f, (e - C - N * 1.5f).Unit, (e - C).Len, Atari.MARUGOTO, out _)) kSide = -1; }
            float far = q.R > 5 ? 1.7f : 1; kame.Cine(900, C + (N * 4.6f + R * (5.0f * kSide) + f * -1.0f) * far, C + N * 0.9f, 52, 0.22f); if (kimeT < KIME) return; kime = null; o.muku = false; o.Set(Otoko.J.Tobu); o.v = N * 5.0f + V3.up * (N.y > 0.5f ? 1.5f : 5.0f); o.take = o.p.y; o.mute = 0.5f; o.bone = -1; kimeta?.Invoke(q);
        }

        // ---------- 踏まれる・落ちる・打たれる ----------
        void Fumareru() { foreach (var e in u.koto) if ((e.k == 0 || e.k == 1 || e.k == 4) && !naka && !bamen && o.bone < 0 && (o.j == Otoko.J.Tatsu || o.j == Otoko.J.Yoroke || o.j == Otoko.J.Kawasu || o.j == Otoko.J.Tsuku)) { float d = (o.p - e.p).Flat, r = e.k == 0 ? 4.2f : 7.0f; if (d < r) { var n = (o.p - e.p).Ground; n = n.Sq < 0.1f ? V3.Dir(u.yaw + 1.6f) : n.Unit; if (Itai(n, e.k == 0 ? 9 : 14, "fumi")) { } } else if (e.k != 0 && d < 24) nami.Add(new Nami { p = e.p, r = d < 8 ? 7 : 6, on = true }); } for (int i = nami.Count - 1; i >= 0; i--) { var n = nami[i]; n.r += 26 * lastDt; nami[i] = n; float d = (o.p - n.p).Flat; if (n.r > 26) { nami.RemoveAt(i); continue; } if (n.r >= d && n.r - 26 * lastDt < d + 0.01f && o.bone < 0 && o.j == Otoko.J.Tatsu && !o.ukeru && o.muteki <= 0) { o.v = (o.p - n.p).Ground.Unit * 7; o.Set(Otoko.J.Yoroke); Ev("s_nami", o.p); } } }
        /// <summary>左手の払い（兜の上）。手の場所が近いと、はらわれる。かわしている間と、鎖にしがみついている間は当たらない</summary>
/// <summary>頭の上の、手の払い。手が来る前の少しの間に、かわすか、鎖につかまれば、必ず助かる。一度の払いで、当たるのは一度だけ</summary>
        bool haraiZumi; public int yoketa; void Harawareru()
        {
            a.udeNuki = u.waza == Ugoki.Waza.Harai && !Atari.Hidariude(o.bone); if (u.waza != Ugoki.Waza.Harai) { haraiZumi = false; return; } if (haraiZumi || u.wt < 1.35f || u.wt > 2.6f || bamen || kime != null) return;
            var h = u.At(Kyohei.B.UdeL2, Kyohei.Rest[(int)Kyohei.B.UdeL2] - V3.up * 2.4f); if ((h - o.Mune).Len > 4.3f) return; haraiZumi = true;
            if (o.j == Otoko.J.Noboru || o.yokeT > 0) { Ev("s_kaze", o.Mune, 1.4f); if (o.yokeT > 0) { yoketa++; Yukkuri(0.32f, 0.22f); } return; }
            if (o.muteki > 0) return; var v = (u.W[(int)Kyohei.B.UdeL2] - u.W0[(int)Kyohei.B.UdeL2]).Ground.Unit; Itai(v.Sq < 0.1f ? u.Mae : v, 8.5f, "harai");
        }
        /// <summary>槍の突き。落ちる場所と、残りの秒（見える側が、印を出す）</summary>
        public V3 yariP; public float yariT = -1; public bool yariSasu; void Yarareru() { if (u.waza == Ugoki.Waza.Tsuki && u.wt < 2.2f) yariT = MathF.Max(0, 2.2f - u.wt); else yariT = -1; foreach (var e in u.koto) if (e.k == 3 && e.i == 0 && !bamen) { var d = o.p - e.p; if (d.Flat < 2.5f && MathF.Abs(d.y) < 4 && o.muteki <= 0) Itai(d.Flat < 0.2f ? -u.Mae : d.Ground.Unit, 9, "yari"); else if (d.Flat < 9 && o.j == Otoko.J.Tatsu) Ev("s_kaze", o.p); } }
        /// <summary>終わりの場面の見え方：夜明け 0〜1、襟の紋、花丸（骨から見た場所と向き、描いた割合）</summary>
        public float ake; public bool mon; public float hana = -1; public V3 hanaP, hanaN; public int hanaB = -1; public float hanaR = 2.4f;
        /// <summary>始まりの海の船。海の下の荷の、影 0〜1 と、紅い目 0〜1</summary>
        public readonly Fune fune = new Fune(); public float kage, sokoMe; /// <summary>町の窓のうち、灯のともっている割合 0〜1。浜に近い一軒の、あの窓の灯 0〜1</summary>
        public float machi, mado; /// <summary>沖から返ってくる大波：-1 = ない、0 沖の岩 → 1 巨人の背。高さ（m）</summary>
        public float kaeri = -1, kaeriH = 6; /// <summary>人が、もう浜にいない（終わりの一枚）</summary>
        public bool inai; /// <summary>始まりと夜明けの見え方を、ふつうの夜へもどす</summary>
        public void KeshikiModosu() { fune.Kesu(); kage = sokoMe = machi = mado = 0; kaeri = -1; inai = false; }
        struct Nami { public V3 p; public float r; public bool on; } readonly List<Nami> nami = new List<Nami>(); float lastDt = 1 / 60f;
        /// <summary>打たれた。当たったら true。余裕が 1 つへる</summary>
        public bool Itai(V3 d, float power, string wake) { if (bamen || kime != null || ex != null && ex.makeT > 0) return false; if (!o.Utareru(d, power)) return false; utareta++; tomari = 0.06f; Heru(wake); Ev("s_itai", o.Mune, 1, d); return true; }
        void Heru(string wake) { yoyu--; dayori.Add("{\"k\":\"heru\",\"n\":" + Math.Max(yoyu, 0) + ",\"w\":\"" + wake + "\"}"); if (yoyu <= 0) ex?.Make(wake); }
        public void Kaeshita() { kaeshi++; tomari = 0.05f; Yukkuri(0.45f, 0.28f); Ev("s_kaeshi", o.Mune, 1, o.Mae); }
        /// <summary>時を、しばらく遅くする</summary>
        public void Yukkuri(float to, float sec) { jikanTo = to; jikan = MathF.Min(jikan, to + 0.15f); jikanT = sec; }

        /// <summary>落ちている時の、助け。海に着く前に線を一本打てば、最後の足場へもどれる</summary>
        public float sukuiT; public bool sukui; bool sukuiZumi; float ochiT, sukuiMae; public V3? fukki; public float fukkiYaw; public int fukkiBone = -1; /// <summary>もどる所が、つかまる所なら true</summary>
        public bool fukkiTsuri;
        void Otosu(ref Te t, float dt)
        {
            lastDt = MathF.Max(dt * jikan, 1e-4f); if (o.j != Otoko.J.Tobu) { sukui = false; if (o.j == Otoko.J.Tatsu || o.j == Otoko.J.Noboru) sukuiZumi = false; } else if (!sukuiZumi && !bamen && o.v.y < -6)
            {
                float yuka = naka ? soko : Shima.Take(o.p.x, o.p.z), hi = o.take - yuka; if (hi > (naka ? 4.5f : o.mizuOchi) && o.ochiru > (naka ? 2.6f : 4.5f) && o.saigo.ok && o.saigo.bone >= 0 && (naka && Tani(o.p) || !Uke(o.p, o.p.y - yuka))) { sukui = sukuiZumi = true; sukuiT = 0; Yukkuri(0.30f, 9); dayori.Add("{\"k\":\"sukui\",\"on\":1}"); }
            }
            if (sukui) { sukuiT += dt; bool jidou = nanido == 0 && sukuiT > 1.0f; if (t.nageJ || jidou) { sukui = false; jikanTo = 1; jikanT = 0; o.HajimeModoru(); Ev("s_sukui", o.Mune, 1, o.Saigo); dayori.Add("{\"k\":\"sukui\",\"on\":0,\"ok\":1}"); sukuiMae = 0; } else if (sukuiT > 1.7f) { sukui = false; jikanTo = 1; jikanT = 0; dayori.Add("{\"k\":\"sukui\",\"on\":0}"); } } else if (jikanTo < 1 && jikanT > 5 && o.j != Otoko.J.Tobu) { jikanTo = 1; jikanT = 0; }
            if (naka && (o.p.y < soko && o.j == Otoko.J.Tobu || Tani(o.p) && o.p.y < -3.2f && (o.j == Otoko.J.Tatsu || o.j == Otoko.J.Noboru))) { o.Set(Otoko.J.Ochita); o.v = V3.zero; Ev("o_ochita", o.p); }
            sukuiMae += dt; if (o.j == Otoko.J.Ochita) { if (ochiT == 0) { sukui = false; jikanTo = 1; jikanT = 0; dayori.Add("{\"k\":\"ochita\"}"); } ochiT += dt; if (ochiT > 1.15f && ochiT - dt <= 1.15f) { ochita++; Heru("ochi"); } if (ochiT > 1.55f && yoyu > 0) { ochiT = 0; Fukki(); } } else ochiT = 0;
        }
        /// <summary>巨人の体の途中まで落ちて止まった時：さっきの所へ、線で戻れる（長い道を、登り直さなくてよい）。maeT は、止まってからの秒</summary>
        Otoko.Ashiba mae, kari; bool maeOk, otiru; Otoko.Ashiba taka; float hikuT; bool hikui; public float maeT; public bool Modoreru { get { return maeOk && !naka && !bamen && kime == null && (o.bone >= 0 && o.bone < Atari.JI || hikui) && (o.j == Otoko.J.Tatsu || o.j == Otoko.J.Noboru) && (maeT < 8 || !c.aru); } }
        void Tochuu(float dt)
        {
            if (naka || bamen || ex != null && ex.makeT > 0 || o.j == Otoko.J.Modoru || o.j == Otoko.J.Ochita) { maeOk = otiru = hikui = false; return; } if (o.j == Otoko.J.Tobu) { if (!otiru && !maeOk && o.ochiru > 3 && o.saigo.ok && o.saigo.bone >= 0) { otiru = true; kari = o.saigo; } return; }
            if (o.j != Otoko.J.Tatsu && o.j != Otoko.J.Noboru) return;
            // 背中より上の問で、低い所や海まで下りてしまった時も、さっきの高い所へ、線で戻れる
            if (ex != null && ex.dan >= 4 && ex.dan <= 6) { if (o.saigo.ok && o.saigo.bone >= 0 && o.saigo.bone < Atari.JI && a.Out(o.saigo.bone, o.saigo.l).y > 52) taka = o.saigo; if (taka.ok && !maeOk && !otiru && (o.bone < 0 || o.p.y < 40)) { hikuT += dt; if (hikuT > 1) { hikuT = 0; mae = taka; maeOk = hikui = true; maeT = 0; } } else hikuT = 0; } else { taka.ok = hikui = false; hikuT = 0; }
            if (otiru) { otiru = false; if (o.bone >= 0 && a.Out(kari.bone, kari.l).y - o.p.y > 9) { mae = kari; maeOk = true; maeT = 0; } } if (maeOk) { maeT += dt; if (o.bone < 0 && !hikui || a.Out(mae.bone, mae.l).y - o.p.y < 5) maeOk = hikui = false; }
        }
        static bool Tani(V3 p) { return p.z > Kikan.TANI0 - 0.3f && p.z < Kikan.TANI1 + 0.3f; }
        /// <summary>この下に、受けとめる足場があるか</summary>
        bool Uke(V3 p, float h) { return a.Ray(p, -V3.up, MathF.Min(h - 0.5f, 18), Atari.MARUGOTO, out var g) && g.n.y > 0.55f; }
        float fukkiT = 99; void Fukki() { bool mae = fukkiT < 4 && fukki.HasValue || !o.saigo.ok; if (mae) { o.Oku(a.Out(fukkiBone, fukki.Value), Atari.Ugoku(fukkiBone) && fukkiBone < Atari.JI ? fukkiYaw + u.yaw : fukkiYaw); o.bone = fukkiBone; if (fukkiTsuri) o.Tsukamaru(o.p + V3.up * 1.1f, 2.2f, o.Mae, -0.4f); } else o.Kaeru(); o.muteki = 2; fukkiT = 0; kame.Muku(o.yaw); kame.Tobu(); dayori.Add("{\"k\":\"modotta\"}"); }
        public float soko = -999;

        // ---------- 起きた事を集める ----------
        void Hakobu() { }
        void Hirou()
        {
            fukkiT += lastDt; foreach (var e in o.koto) koto.Add(new Koto { k = "o_" + e.k, p = e.p, v = e.v }); o.koto.Clear(); foreach (var e in u.koto) { if (naka || u.shizumi > 6) break; koto.Add(new Koto { k = "u_" + e.k, p = e.p, v = e.v, i = e.i }); ex?.Kyo(e.k, e.i, e.p); } u.koto.Clear(); foreach (var e in c.koto) { koto.Add(new Koto { k = "c_" + e.k, p = e.p, q = e.q, i = e.i }); ex?.Ten(e.k, e.m, e.i); } c.koto.Clear(); foreach (var e in tai.koto) koto.Add(new Koto { k = "k_" + e.k, p = e.p, q = e.d, i = e.i }); tai.koto.Clear();
        }
        partial void NakaTick(float dt); partial void NakaHe(bool on); public void Naka(bool on) { naka = o.naka = on; a.sou = on ? Atari.NAKA : Atari.SOTO | Atari.SHIMA; soko = -999; NakaHe(on); }
        /// <summary>見える側が読む：目の光、ひび、こわれ具合、走査の光（負 = なし）</summary>
        public float me = 1, hibi = 1, koware, sukyan = -1; /// <summary>馬の目の光（問三の後は 0）</summary>
        public float atamaMe = 1;
        public Shiken ex;
    }
}

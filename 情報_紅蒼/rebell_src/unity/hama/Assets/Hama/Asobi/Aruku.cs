// 歩く場面のもと：四人の列、町の人、話しかけ、カメラ、芝居の道具。幕ごとの中身は Maku1〜5
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public abstract class Aruku : Bamen
    {
        protected readonly Nagare na = new Nagare(); readonly List<Nagare> yoko = new List<Nagare>(); public readonly List<Yaku> hito = new List<Yaku>(), tai = new List<Yaku>(); protected Yaku K, A, S, H, tikaku; protected string meate; protected Kiroku ki { get { return app.ki; } } protected Ba ba { get { return app.ba; } } protected Yaku Saki { get { return tai[0]; } }
        readonly Botan bt = new Botan { w = 92, h = 28 }; V3 mato; bool mato_; float simesu, miti; string osirase; float osiT = 99; const int N = 128; readonly float[] asix = new float[N], asiz = new float[N]; int asi, yoke; protected bool tuite = true, kinsi, kaesu = true;      // tuite = うしろの者が、先頭の足あとを追う。kinsi = 歩けない
        // カメラ
        protected float cx, cy = 2.2f, cz = 8, kyo = 15, pitch = .2f, yaw, yokoK = .74f; float kamx, kamy, kamz, kamk, kamp, kamw, kamv; bool kam; protected float ie = 1, ieM = 1, umi = -.12f, umiM = -.12f, ookii, kurai, kuraiM, yure; protected int gmC; protected float gmA;      // kurai = 画面を暗くする、gm = 画面にかぶせる光
        // 幕の題、字幕
        int dai; float daiT = 99; string uta; float utaT = 99, utaN;

        // ---- 芝居の道具 ----
        protected static object Han(params string[] s) { return Katari.Hanasu(s); } /// <summary>話しかけると、これだけ話す</summary>
        protected static Func<IEnumerator> Hn(params string[] s) { return () => Katari.Hanasu(s); } protected Yaku Mi(string e) { return hito.Find(h => h.e == e); }
        /// <summary>空を見あげる。n 秒</summary>
        protected IEnumerator Miageru(float x, float n, float v = 1.1f) { Kam(x, 7.4f, 12, 15, -.25f, v); Oto("hosi", 0, .7f); yield return n; }
        protected Yaku Hito_(string e, string na, float x, float z, bool hidari = false, Func<IEnumerator> hanasi = null, int koe = -1) { var y = new Yaku(e, na, x, z, hidari) { hanasi = hanasi, koe = koe }; hito.Add(y); return y; }
        protected Yaku Mono_(string na, float x, float z, Func<IEnumerator> hanasi, float ma = 1.7f) { var y = new Yaku("", na, x, z) { hanasi = hanasi, sirabe = true, ma = ma }; hito.Add(y); return y; }
        /// <summary>四人の列を作る。who = "ka" なら紅と蒼</summary>
        protected void Tai(string who, float x, float z, bool hidari = false) { tai.Clear(); int i = 0; foreach (var c in who) { var y = new Yaku(c.ToString(), c == 'k' ? "紅" : c == 'a' ? "蒼" : c == 's' ? "大倉" : "ひなた", x + (hidari ? 1.1f : -1.1f) * i, z + (i % 2 == 0 ? 0 : .35f), hidari) { zure = i * .7f, kabe = false }; if (c == 'k') K = y; else if (c == 'a') A = y; else if (c == 's') S = y; else H = y; tai.Add(y); hito.Add(y); i++; } Soroe(); cx = x + (hidari ? -1 : 1); cz = z; }
        protected void Kuwaeru(Yaku y) { y.kabe = false; if (!tai.Contains(y)) tai.Add(y); if (!hito.Contains(y)) hito.Add(y); }
        /// <summary>足あとの列を、いま立っている所に合わせて作り直す</summary>
        protected void Soroe() { asi = 0; for (int i = 0; i < N; i++) { float u = i / AIDA; int j = Math.Min((int)u, tai.Count - 1), k = Math.Min(j + 1, tai.Count - 1); float f = k == j ? 0 : u - j; int q = (N - i) % N; asix[q] = M.Lerp(tai[j].x, tai[k].x, f); asiz[q] = M.Lerp(tai[j].z, tai[k].z, f); } tuite = true; aida = AIDA; foreach (var y in tai) y.iku = false; }
        protected void Yuke(Yaku y, float x, float z, float v = 2.2f) { y.su = null; y.sx = x; y.sz = z; y.haya = v; y.hasiru = v > 3.4f; y.iku = true; }
        protected IEnumerator Iku(Yaku y, float x, float z, float v = 2.2f) { Yuke(y, x, z, v); while (y.iku) yield return null; }
        /// <summary>芝居の間、ほかの事も同時に進める</summary>
        protected void Yoko(IEnumerator e) { var n = new Nagare(); n.Hajime(e); yoko.Add(n); }
        /// <summary>芝居のカメラ。v = 寄る速さ</summary>
        protected void Kam(float x, float y, float z, float k, float p = .17f, float v = 2, float w = 0) { if (E.VW > E.VH && p >= .06f && k <= 20) y = Math.Min(y, M.Max(-.2f, app.ba.Taka(x, z)) + .149f * k - .05f); kam = true; kamx = x;      // 足もとが、話の札に隠れない高さまで
            kamy = y; kamz = z; kamk = k; kamp = p; kamv = v; kamw = w; sageM = 0; yoriM = 0; soto = false; } protected void KamModosu() { kam = false; sageM = 0; yoriM = 0; } protected void KamSugu() { sage = 0; yori = 0; cx = kamx; cy = kamy; cz = kamz; kyo = kamk; pitch = kamp; yaw = kamw; }
        protected void Osirase(string s) { osirase = s; osiT = 0; } /// <summary>お知らせを、長めに出す（v は負）</summary>
        protected void Okurasu(float v) { osiT = v; } protected void Makudai(int i) { dai = i; daiT = 0; }
        /// <summary>画面のまん中に、しずかに出る字（うた、ひとりでに聞こえる声）</summary>
        protected void Uta(string s, float n = 4) { uta = s; utaT = 0; utaN = n; } protected void Oto(string s, float p = 0, float v = 1, float w = 0, float at = 0) { app.pg.Oto(s, p, v, w, at); }
        protected void Muku(Yaku a, params Yaku[] o) { foreach (var y in o) if (y != null) y.Muku(a); } protected void Minna(float x) { foreach (var y in tai) y.Muku(x); } protected void Hikaru(int rgb, float a) { gmC = rgb; gmA = a; } protected void Yurasu(float a) { yure = M.Max(yure, a); }
        protected IEnumerator Kimoti(Yaku y, int i, float n = .7f) { y.Kimo(i); Oto("fuki", i, .7f); yield return n; }
        protected int Kv(int i) { return ki.koe[i]; }

        // ---- 幕ごとに決める所 ----
        protected abstract IEnumerator Hajimari(); protected virtual IEnumerator Mihari() { return null; } protected virtual void KakuMono() { } protected virtual void Tocyuu(float dt) { } protected virtual bool Toudai { get { return true; } }
        public override string Nani() { return tai.Count == 0 ? "-" : M.Floor(Saki.x * 10) / 10 + " " + M.Floor(Saki.z * 10) / 10 + " " + (na.Owari ? "歩" : "芝") + " " + meate; }

        // ---- 声を聞く ----
        public static readonly string[,] TASUKE = { { "縄の結び目：戦いのはじめ、力が一つ多い", "潮の読み方：大波が、敵の守りを一つ多くうばう" }, { "あたたかいおにぎり：戦いで一度、みんなを癒やす", "戸をおさえる手：まもると、傷が癒える" }, { "さわった甲羅：紅蒼交錯が、半分たまって始まる", "百二回の目：敵の弱点が、はじめから見える" }, { "ない欄：守りをくずした時の、痛手が増える", "すみの絵：敵のはじめの一手が遅れる" }, { "つけた息：倒れそうな時、一度だけ踏みとどまる", "塔を向いた足：ねらわれた時、力が一つたまる" }, { "おぼえた子守歌：癒やしが、一倍半になる", "ひと休み：まもると、力が一つたまる" } };
        protected IEnumerator Kotae(int i, string toi, IEnumerator k, IEnumerator a) { yield return Katari.Erabu(toi, "紅　ぶつかる", "蒼　読みとる"); bool ko = Katari.kotae == 0; yield return .15f; yield return ko ? k : a; ki.koe[i] = ko ? 1 : 2; app.pg.Kaku("kiroku", ki.Dasu()); Oto("koe"); var h = hito.Find(q => q.koe == i); app.Chiru(new V3(h.x, ba.Taka(h.x, h.z) + 1, h.z), 26, ko ? 0xff6a90 : 0x60b8ff, 1.6f, -.4f, 1.6f, .07f); Osirase(TASUKE[i, ko ? 0 : 1]); }

        // ---- 落としもの ----
        public static readonly string[,] OTOSI = { { "名前のかすれた浮き", "漁師" }, { "片方だけの、赤い長ぐつ", "孫" }, { "さびた呼び子", "夜回りのおじさん" }, { "からのインクびん", "町の書記" }, { "片方だけの、軍手", "荷運びの人" }, { "貝がらのくし", "若い母親" }, { "ふたのない弁当箱", "釣りの少年" }, { "青いガラス玉", "数えている子" } };
        protected void Otosi(int i, float x, float z) { if ((ki.mono >> i & 1) != 0) return; Yaku y = null; y = Mono_("何か、光っている", x, z, () => Hirou(y)); y.otosi = i; y.ma = 1.5f; }
        IEnumerator Hirou(Yaku y) { int i = y.otosi; ki.mono |= 1 << i; app.pg.Kaku("kiroku", ki.Dasu()); hito.Remove(y); Oto("hirou"); app.Chiru(new V3(y.x, ba.Taka(y.x, y.z) + .3f, y.z), 20, 0xa0e8ff, 1.5f, -.5f, 1.2f, .07f); Osirase("落としもの「" + OTOSI[i, 0] + "」を拾った"); yield return .1f; if (Kiroku.Kazu(ki.mono) == 1) yield return Han("k_wonder", "だれかの、落としものかな。", "a_normal", "波が、はこんできたんだね。……返せるかもしれない。"); }
        /// <summary>この人の落としものを持っていれば、返す</summary>
        protected bool Kaeseru(Yaku y, out int i) { for (i = 0; i < Kiroku.MONO; i++) if (OTOSI[i, 1] == y.na && (ki.mono >> i & 1) != 0 && (ki.kaesi >> i & 1) == 0) return true; return false; }
        static readonly string[][] KAESU = {
            new[] { "k_smile", "これ、おじいさんの？", "漁師", "……おう。こいつは、まえの舟の浮きだ。", "漁師", "名前、かすれて読めやしねえ。……おれには、読めるがな。" }, new[] { "k_grin", "片っぽ、見つけたよ！", "孫", "あっ、ぼくのながぐつ！", "孫", "うみに、とられたとおもってた。……うみ、かえしてくれたんだね。" },
            new[] { "a_normal", "この笛、もしかして。", "夜回りのおじさん", "おお、わしの呼び子だ！　さびて、鳴るかどうか……。", "夜回りのおじさん", "ピッ。……はは。まだ、鳴るわい。" }, new[] { "a_normal", "からっぽの、インクびんです。", "町の書記", "あ……。これ、さいしょの帳面を書いた時の。", "町の書記", "あのころは、けが人の名前を、書いていました。……ぜんぶ、覚えています。" },
            new[] { "k_grin", "はい、軍手！　片っぽ！", "荷運びの人", "おっ、ありがてえ。……もう片っぽは、いま、はいてる。", "k_wonder", "ずっと、片方で運んでたの？" , "荷運びの人", "すてたら、見つかった時に、かわいそうだろ。" }, new[] { "a_smile", "きれいな、くしですね。", "若い母親", "まあ……。この子が生まれた夜に、なくしたの。", "若い母親", "浜を、歩いてたのよ。月が、きれいで。……そう。暗くても、きれいだった。" },
            new[] { "k_wonder", "弁当箱、ふたがないよ？", "釣りの少年", "あっ、それ！　ふたは、うちにある！", "釣りの少年", "……母ちゃん、ずっと聞くんだよ。『弁当箱は？』って。" }, new[] { "k_smile", "ガラス玉。きみの？", "数えている子", "うん。……かめさんに、あげたの。", "数えている子", "かえって、きちゃった。……また、あげる。" } };
        IEnumerator Hanasikake(Yaku y) { var P = Saki; float yd = P.x - y.x, ys = yd >= 0 ? .95f : -.95f; if (M.Abs(yd) < .8f) for (int k = 0; k < 2; k++, ys = -ys) if (Aku(P, y.x + ys, P.z)) { Yuke(P, y.x + ys, P.z, 2.8f); while (P.iku) yield return null; P.Muku(y); y.Muku(P); break; } int i; if (kaesu && Kaeseru(y, out i)) { yield return Han(KAESU[i]); ki.kaesi |= 1 << i; app.pg.Kaku("kiroku", ki.Dasu()); Oto("koe", 5); y.Kimo(6); app.Chiru(new V3(y.x, ba.Taka(y.x, y.z) + 1, y.z), 20, 0xffd890, 1.4f, -.4f, 1.4f, .07f); Osirase("「" + OTOSI[i, 0] + "」を返した　" + Kiroku.Kazu(ki.kaesi) + "／" + Kiroku.MONO); yield return .5f; yield break; } yield return y.hanasi(); }

        // ---- 進む ----
        public string Meate { get { return meate; } } public override int Yasumeru { get { return na.Owari && !kinsi ? 2 : 1; } }
        public override void Hajime() { app.yuka = .02f; na.Hajime(Hajimari()); }
        public override void Susumu(float dt, ref Te te)
        {
            app.dt = dt; na.Susumu(dt); for (int i = yoko.Count - 1; i >= 0; i--) { yoko[i].Susumu(dt); if (yoko[i].Owari) yoko.RemoveAt(i); } osiT += dt; daiT += dt; utaT += dt; ie = M.Tikaku(ie, ieM, 1.8f, dt); umi = M.Tikaku(umi, umiM, .8f, dt); ookii = M.Max(0, ookii - dt * .3f); kurai = M.Tikaku(kurai, kuraiM, 3, dt); yure = M.Max(0, yure - dt * 2.4f); gmA = M.Max(0, gmA - dt * .9f); simesu = M.Max(0, simesu - dt * 2); foreach (var h in hito) { h.Susumu(dt); Aruki(h, dt); } Tocyuu(dt); if (tai.Count == 0) return;
            bool ugokeru = na.Owari && !Katari.Aru && !app.Kawari && !kinsi; var P = Saki; float vx = 0, vz = 0; tikaku = null; float ma = 99; foreach (var h in hito) if (h.hanasi != null && h.miru) { float d = M.Sqrt((h.x - P.x) * (h.x - P.x) + (h.z - P.z) * (h.z - P.z)); float yu = h.otosi >= 0 ? .6f : h.sirabe ? 0 : .3f; if (d < h.ma && d - yu < ma) { ma = d - yu; tikaku = h; } }
            if (ugokeru)
            {
                bt.x = E.VW * .5f - 46; bt.y = E.VH - (E.VW <= E.VH ? 90 : 46); if (tikaku != null && (te.kettei || te.osu && (bt.In(te) || Osareta(tikaku, te)))) { var h = tikaku; if (!h.sirabe) { h.iku = false; h.Muku(P); } P.Muku(h); for (int i = 1; i < tai.Count; i++) tai[i].Muku(h); mato_ = false; Oto("okuru", 0, .8f); aite = h.sirabe ? null : h; na.Hajime(h.sirabe ? h.hanasi() : Hanasikake(h)); ugokeru = false; }
                else
                {
                    vx = te.juji; vz = (te.ue ? 1 : 0) - (te.sita ? 1 : 0); if (vx != 0 || vz != 0) mato_ = false; if (te.ima) { V3 q; if (Yuka(te.x, te.y, out q)) { mato = q; mato_ = true; simesu = 1; } }
                    if (mato_) { float dx = mato.x - P.x, dz = mato.z - P.z, l = M.Sqrt(dx * dx + dz * dz); if (l < .15f) mato_ = false; else { float k = M.Min(1, l * 1.5f); vx = dx / l * k; vz = dz / l * k; } }
                }
            }
            if (!P.iku) Aruite(P, vx, vz, dt, ugokeru); else { Asiato(P); }
            if (Katari.Aru && !kam) aida = M.Max(YORU, aida - dt * 9); if (tuite) for (int i = 1; i < tai.Count; i++) { var y = tai[i]; if (y.iku) continue; float q_ = aida * i; int qa = (int)q_, q = (asi + N - qa) % N, qb = (q + N - 1) % N; float gx = M.Lerp(asix[q], asix[qb], q_ - qa), gz = M.Lerp(asiz[q], asiz[qb], q_ - qa); if (Katari.Aru && !kam) gx = Zurasu(i, gx, gz); float l = M.Sqrt((gx - y.x) * (gx - y.x) + (gz - y.z) * (gz - y.z)); if (l > .05f) { float s = M.Min(l, 5.2f * (l > 1.6f ? 1.5f : 1.1f) * dt); y.hasiru = P.hasiru; y.su = null; float dx = (gx - y.x) / l * s; y.x += dx; y.z += (gz - y.z) / l * s; y.Aruita(s, dx / M.Max(dt, .001f) * .1f); } else if (ugokeru && y.su == null && !y.ugoita && M.Abs(P.x - y.x) > .3f) y.Muku(P); }
            if (ugokeru && na.Owari) { var e = Mihari(); if (e != null) { mato_ = false; na.Hajime(e); } }
            if (kam) { float v = kamv; cx = M.Tikaku(cx, kamx, v, dt); cy = M.Tikaku(cy, kamy, v, dt); cz = M.Tikaku(cz, kamz, v, dt); kyo = M.Tikaku(kyo, kamk, v, dt); pitch = M.Tikaku(pitch, kamp, v, dt); yaw = M.Tikaku(yaw, kamw, v, dt); } else { yaw = M.Tikaku(yaw, 0, 2, dt); Kamera(dt); } yokoK = M.Tikaku(yokoK, kam || Katari.Aru || tai.Count > 2 ? .74f : .62f, 1.8f, dt);      // 縦持ちで、二人で歩く間は、少し近くから
            if (na.Owari) yoriM = 0; else if (Katari.Ima != null && !soto) yoriM = Yokoyori(); yori = M.Tikaku(yori, yoriM, 2.6f, dt); if (na.Owari) sageM = 0; else if (Katari.Ima != null && E.VW > E.VH && (!kam || kamp >= .06f && kamk <= 20)) sageM = M.Max(sageM, Asimoto()); sage = M.Tikaku(sage, sageM, 2.4f, dt);
        }
        /// <summary>話の間、仲間どうしの顔が重ならない所へずらす</summary>
        Yaku aite; float Zurasu(int i, float gx, float gz) { var y = tai[i]; for (int k = 0; k < 15; k++) { float x = gx + ((k & 1) == 0 ? 1 : -1) * (k + 1) / 2 * .3f * (Saki.hidari ? 1 : -1); bool a = (k == 0 || Aku(y, x, gz)) && (aite == null || gz > aite.z || M.Abs(x - aite.x) > .68f); for (int j = 0; j < i && a; j++) a = M.Abs(x - tai[j].x) > .62f || M.Abs(gz - tai[j].z) > 2; if (a) return x; } return gx; }
        /// <summary>きまった道を行き来する、ひとり言を言う（札が重ならないよう、いちどに一人だけ）</summary>
        float hitoriMa; void Aruki(Yaku h, float dt) { if (h.hitori != null && tai.Count > 0 && na.Owari && (h.hitoriT -= dt) <= 0 && app.t > hitoriMa && (tikaku == null || tikaku == h) && M.Abs(h.x - Saki.x) < 3.6f && M.Abs(h.z - Saki.z) < 4) { h.Iu(h.hitori[M.Ri(h.hitori.Length)]); h.hitoriT = M.R(8, 14); hitoriMa = app.t + 3.9f; } if (h.michi == null || h.iku || tikaku == h || !na.Owari) return; if ((h.mati -= dt) > 0) return; h.mi = (h.mi + 1) % (h.michi.Length / 2); h.sx = h.michi[h.mi * 2]; h.sz = h.michi[h.mi * 2 + 1]; h.haya = h.ahaya; h.iku = true; h.mati = M.R(1.5f, 4.5f); }
        void Aruite(Yaku P, float vx, float vz, float dt, bool ugokeru)
        {
            float L = M.Sqrt(vx * vx + vz * vz); if (L > 1) { vx /= L; vz /= L; L = 1; } const float V = 5.2f; float ox = P.x, oz = P.z; if (!mato_ && vz == 0 && M.Abs(vx) > .3f) vz = Yoseru(P.x, P.z, vx); P.hasiru = L > .75f;
            if (L > 0) { P.su = null; float px = vx * V * dt, pz = vz * V * .85f * dt; bool xo = Ugoku(P, px, 0), zo = Ugoku(P, 0, pz); if (!xo && M.Abs(vx) > .3f && M.Abs(vz) < .3f) { float s = M.Abs(px) * .8f; if (yoke == 0) yoke = Yokeru(P, px > 0 ? .12f : -.12f); if (yoke != 0 && !Ugoku(P, 0, s * yoke)) yoke = 0; } else if (xo) yoke = 0; }
            float id = M.Sqrt((P.x - ox) * (P.x - ox) + (P.z - oz) * (P.z - oz)); if (id > .002f) { P.Aruita(id, M.Abs(vx) > .1f ? vx : 0); Asiato(P); } else { P.ari = 0; if (mato_ && ugokeru) mato_ = false; }
        }
        const float AIDA = 15, YORU = 10; float aida = AIDA;      // 仲間の間（足あとの数）。話す時は寄り、歩きだすと少しずつ開く
        float oto_; void Asiato(Yaku P) { int q = asi; float d = M.Sqrt((P.x - asix[q]) * (P.x - asix[q]) + (P.z - asiz[q]) * (P.z - asiz[q])); if (d < .09f) return; int n = (int)(d / .09f); float hx = asix[q], hz = asiz[q], hk = .09f / d; if (n > 20) { n = 20; hk = 1f / n; } for (int i = 1; i <= n; i++) { asi = (asi + 1) % N; asix[asi] = M.Lerp(hx, P.x, i * hk); asiz[asi] = M.Lerp(hz, P.z, i * hk); } aida = M.Min(AIDA, aida + n * .16f); if ((oto_ += n * .09f) < 1.15f) return; oto_ = 0; string s = Yukaoto(P.x, P.z); app.pg.Oto(s, M.R(-1, 1), .5f, 0, 0); if (s == "asisuna") app.Chiru(new V3(P.x, ba.Taka(P.x, P.z) + .05f, P.z - .1f), 3, 0x806858, .5f, 2, .4f, .05f, .5f); }
        protected virtual string Yukaoto(float x, float z) { return ba is Sekai && !(Sekai.Takasa(x, z) > 1.15f && x > Sekai.MX0 && x < Sekai.MX1) ? "asisuna" : "asiisi"; }
        /// <summary>石段のある所へ、そっと寄せる</summary>
        protected virtual float Yoseru(float x, float z, float vx) { return (z > 4.6f || z < 3.2f) && (vx > 0 ? x > -15 && x < -3.2f || x > 29 && x < 33.5f : x > 32.5f && x < 44 || x > -4.5f && x < 0) ? (z > 4 ? -1 : 1) * .75f : 0; }
        int Yokeru(Yaku P, float d) { int o = 0; float mi = 99; for (int k = -1; k < 2; k += 2) for (float q = .1f; q < 5; q += .1f) { if (!Aku(P, P.x, P.z + q * k)) break; if (Aku(P, P.x + d, P.z + q * k)) { if (q < mi) { mi = q; o = k; } break; } } return o; }
        protected virtual bool Ikeru(float x, float z) { return true; }
        bool Aku(Yaku P, float x, float z) { if (!Ikeru(x, z) || !ba.Tooru(x, z) || M.Abs(ba.Taka(x, z) - ba.Taka(P.x, P.z)) > .5f) return false; foreach (var h in hito) if (h.kabe && h.miru && h.e != "") { float a = (h.x - x) * (h.x - x) + (h.z - z) * (h.z - z); if (a < .42f && a < (h.x - P.x) * (h.x - P.x) + (h.z - P.z) * (h.z - P.z)) return false; } return true; }
        // ---- ひとり言の帯：顔と立て札をさけて、いちばん じゃまにならない所に出す。どこへ置いても顔をかくす時は、出さない ----
        readonly List<float[]> saku = new List<float[]>();      // さける所（左、上、右、下、重さ）
        void Sakeru()
        {
            saku.Clear(); float a, b, c, d; foreach (var v in hito) if (v.miru && v.e != "" && Koma.Doko(new V3(v.x, ba.Taka(v.x, v.z) + v.Atama, v.z), out a, out b) && a > -30 && a < E.VW + 30) saku.Add(new[] { a - 13, b - 3, a + 13, b + 25, .6f });
            if (ba is Sekai) foreach (var q in ((Sekai)ba).kanban) if (Koma.Doko(new V3(q[0] - q[2] / 2, q[4], q[1]), out a, out b) && Koma.Doko(new V3(q[0] + q[2] / 2, q[3], q[1]), out c, out d) && c > 0 && a < E.VW) saku.Add(new[] { a, b, c, d, .25f }); saku.Add(new float[] { 0, 0, E.VW, 34, .3f });
        }
        void Obi(Yaku h, float x, float y)
        {
            bool ima = h.tubuT < h.tubuM; h.tubuM = h.tubuT; float w = E.Haba(12, h.tubu) + 18, best = 1e9f, bx = 0, by = 0, kao = 0, hada = M.Max(10, (w / 2 - 12) / 4); for (int i = 0; i < 13; i++) for (int j = -4; j <= 4; j++)
            {
                float X_ = M.Clamp(x + j * hada, w / 2 + 4, E.VW - w / 2 - 4), Y_ = M.Max(24, y - i * 7), s = M.Abs(X_ - x) * .35f + i * 3.2f + (ima ? 0 : (M.Abs(X_ - x - h.tubuX) + M.Abs(Y_ - y - h.tubuO)) * .25f), f = 0; foreach (var r in saku) { float u = M.Min(r[2], X_ + w / 2) - M.Max(r[0], X_ - w / 2), v = M.Min(r[3], Y_) - M.Max(r[1], Y_ - 20); if (u > 0 && v > 0) { s += u * v * r[4]; if (r[4] > .5f) f += u * v; } }
                if (s < best) { best = s; bx = X_ - x; by = Y_ - y; kao = f; }
            }
            h.tubuX = ima ? bx : M.Tikaku(h.tubuX, bx, 7, app.dt); h.tubuO = ima ? by : M.Tikaku(h.tubuO, by, 7, app.dt); h.tubuA = ima ? kao > 70 ? 0 : 1 : M.Tikaku(h.tubuA, kao > 70 ? 0 : 1, 8, app.dt);
            float a = M.C1(h.tubuT * 6) * M.C1((3.4f - h.tubuT) * 4) * h.tubuA, X = M.Floor(M.Clamp(x + h.tubuX, w / 2 + 4, E.VW - w / 2 - 4)), Y = M.Floor(y + h.tubuO), xs = M.Floor(M.Clamp(x, X - w / 2 + 10, X + w / 2 - 10)); saku.Add(new[] { X - w / 2, Y - 20, X + w / 2, Y, .5f }); if (a < .02f) return;
            E.Mado(E.Get("mado_usu"), X - M.Floor(w / 2), Y - 20, w, 20, 9, E.C(0xffffff, a)); for (int i = 0; i < 4; i++) E.Hako(xs - 3 + i, Y + i, 7 - i * 2, 1, E.C(0x0a0c18, .62f * a)); E.Naka(12, X, Y - 16, h.tubu, E.C(0xf0ecff, a), E.C(0x05060f, a));
        }
        /// <summary>近くの人の名が、仲間の顔にかかる時は、頭の上へ逃がす</summary>
        float Yokete(Yaku h, float x, float y, float w) { float y0 = y; for (int k = 0; k < 2; k++) { foreach (var v in tai) y = Yoke1(h, v, x, y, w, -999); foreach (var v in hito) if (M.Abs(v.x - h.x) < 9) y = Yoke1(h, v, x, y, w, y0 - 46); if (ba is Sekai) foreach (var q in ((Sekai)ba).kanban) { float a, b, c, d; if (M.Abs(q[0] - h.x) < 9 && Koma.Doko(new V3(q[0] - q[2] / 2, q[4], q[1]), out a, out b) && Koma.Doko(new V3(q[0] + q[2] / 2, q[3], q[1]), out c, out d) && a < x + w / 2 && c > x - w / 2 && y > b - 3 && y - 20 < d && b - 3 >= y0 - 46) y = b - 3; } } return M.Max(y, 24); }
        float Yoke1(Yaku h, Yaku v, float x, float y, float w, float ue) { float a, b; if (v == h || !v.miru || v.e == "" || !Koma.Doko(new V3(v.x, ba.Taka(v.x, v.z) + v.Atama, v.z), out a, out b)) return y; return M.Abs(a - x) < w / 2 + 22 && y > b - 4 && y - 20 < b + 40 && b - 6 >= ue ? b - 6 : y; }
        float yori, yoriM; protected bool soto;      // 話し手が横に外れた時に、カメラを寄せる分。soto = 声だけを聞かせる場面（寄せない）
        float Yokoyori()
        {
            string ima = Katari.Ima, e = ima.Length > 2 && ima[1] == '_' ? ima.Substring(0, 1) : null; Yaku v = null; foreach (var h in tai) if (e != null ? h.e == e : h.na == ima) v = h; if (v == null) foreach (var h in hito) if (h.miru && (e != null ? h.e == e : h.na == ima)) { v = h; break; }
            float x, y, k; if (v == null || !v.miru || v.e == "" || !Koma.Tameshi(new V3(v.x, ba.Taka(v.x, v.z) + v.Atama * .6f, v.z), (kam ? kamx : cx) + yoriM, kam ? kamy : cy, kam ? kamz : cz, kam ? kamk : kyo, kam ? kamp : pitch, kam ? kamw : yaw, .74f, out x, out y, out k) || k <= 0 || y < 0 || y > E.VH - 64) return yoriM;
            float m = E.VW > E.VH ? 50 : 38, d = x < m ? x - m : x > E.VW - m ? x - E.VW + m : 0; return d == 0 || M.Abs(d) > E.VW * (E.VW > E.VH ? .46f : .64f) ? yoriM : yoriM + d / k;
        }
        float sage, sageM;      // 話の札に足もとが隠れないよう、カメラを下げる分
        float Asimoto()
        {
            float o = 0, x, y, h; var ima = Katari.Ima; for (int i = 0; i < tai.Count + hito.Count; i++) { var v = i < tai.Count ? tai[i] : hito[i - tai.Count]; if (!v.miru || v.e == "" || i >= tai.Count && v.na != ima) continue; if (!Koma.Tameshi(new V3(v.x, ba.Taka(v.x, v.z), v.z), (kam ? kamx : cx) + yoriM, kam ? kamy : cy, kam ? kamz : cz, kam ? kamk : kyo, kam ? kamp : pitch, kam ? kamw : yaw, .74f, out x, out y, out h) || x < 0 || x > E.VW || h <= 0) continue; o = M.Max(o, (y - (E.VH - 82)) / h); }
            return M.Min(o, 1.15f);
        }
        bool Ugoku(Yaku P, float dx, float dz) { if (!Aku(P, P.x + dx, P.z + dz)) return false; P.x += dx; P.z += dz; return true; }
        /// <summary>確かめ用：ここへ移す</summary>
        public virtual void Oku(float x, float z) { na.Tomeru(); yoko.Clear(); Katari.Kesu(); kam = false; float i = 0; foreach (var y in tai) { y.x = x - 1.1f * i; y.z = z + .3f * (i++ % 2); y.su = null; y.iku = false; } Soroe(); cx = x; }
        bool Osareta(Yaku h, Te te) { float x, y; if (!Koma.Doko(new V3(h.x, ba.Taka(h.x, h.z) + (h.sirabe ? .4f : .8f), h.z), out x, out y)) return false; return M.Abs(te.x - x) < 26 && M.Abs(te.y - y) < 40; }
        /// <summary>画面の点が、足もとの地面のどこに当たるか</summary>
        bool Yuka(float x, float y, out V3 q)
        {
            float u = (x / E.VW * 2 - 1) * Koma.TanX, v = (1 - y / E.VH * 2) * Koma.TanY; var d = Koma.mae + Koma.migi * u + Koma.ue * v; q = new V3(); if (d.y > -.02f) { q = Koma.me + d * 16; q.z = 14; return true; } float h = ba.Taka(Saki.x, Saki.z); for (int i = 0; i < 3; i++) { q = Koma.me + d * ((h - Koma.me.y) / d.y); h = ba.Taka(q.x, q.z); } if (ba is Sekai) q.z = M.Clamp(q.z, .6f, ((Sekai)ba).iwamiti && q.x > 49 && q.x < 52 ? 19 : 16); return true;
        }

        // ---- カメラと絵 ----
        /// <summary>浜では低く、海と月を見せる。町では少し見おろす</summary>
        protected virtual void Kamera(float dt) { float x = Saki.x, z = Saki.z, mk = M.IO((x + 7) / 8) * (1 - M.IO((x - 31) / 7)); bool han = Katari.Aru; cx = M.Tikaku(cx, M.Clamp(x + (Saki.hidari ? -.9f : .9f), -29, 50), 2.6f, dt); cz = M.Tikaku(cz, M.Lerp(z * .35f + 6.2f, z * .3f + 3.6f, mk), 2.6f, dt); pitch = M.Tikaku(pitch, M.Lerp(.165f, .33f, mk), 2, dt); cy = M.Tikaku(cy, Yd(cx, M.Lerp(2.7f, 2.75f, mk) - (han ? .5f : 0)), 2, dt); kyo = M.Tikaku(kyo, han ? 11.5f : M.Lerp(15, 15.5f, mk), 2, dt); }
        protected float Yd(float x, float y) { return ba is Sekai ? Sekai.Takasa(M.Clamp(x, -38, 50), 4) * .55f + y - .4f : y; }
        protected float nureK = 1; protected virtual void Haikei() { Koma.umi = umi + .10f * M.Sin(app.t * .21f); Koma.nure = Koma.umi + .16f; Koma.nami = .06f + ookii * .22f; Koma.ookii = ookii; }
        public override void Kaku()
        {
            Haikei(); float ut = app.t; Koma.cx = cx + yori; Koma.cy = cy - sage; Koma.cz = cz; Koma.pitch = pitch; Koma.kyo = kyo; Koma.yaw = yaw; Koma.fov = 32; Koma.boke0 = 3.4f; Koma.boke1 = 4.5f; Koma.bokeK = .06f; Koma.yoko = yokoK; Koma.yx = M.Sin(ut * 71) * yure * .5f; Koma.yy = M.Sin(ut * 93) * yure * .5f; Koma.rosyutu *= 1 - .6f * kurai; Koma.gm = new[] { (gmC >> 16 & 255) / 255f * 1.5f, (gmC >> 8 & 255) / 255f * 1.5f, (gmC & 255) / 255f * 1.5f, M.C1(gmA) }; Koma.Kamera();
            foreach (var h in tai) if (h.miru) Koma.Ana(new V3(h.x, ba.Taka(h.x, h.z), h.z)); if (!na.Owari && aite != null && !kam) Koma.Ana(new V3(aite.x, ba.Taka(aite.x, aite.z), aite.z)); ba.Ie_ = ie; ba.Tomosu(ut, app.teikoku); foreach (var h in hito) { if (M.Abs(h.x - cx) > 17 || !h.miru) continue; float y = ba.Taka(h.x, h.z); h.Kaku(ba, ut, nureK * M.C1((Koma.nure + .25f - y) * 3) * .55f); if (h.e != "" && h.e[0] == 'g' && !h.akari && M.Abs(h.x - cx) < 7) Koma.Tomosu(new V3(h.x - .3f, y + 1.3f, h.z - 1.1f), 2.5f, 0xffe6d0, .55f * M.C1(1.5f - Koma.yami[1] * 3.3f), .6f); if (h.sirabe) { if (h.otosi >= 0) Kirari(h, y, ut); continue; } if (h.koe >= 0 && ki.koe[h.koe] == 0) { float b = M.Sin(ut * 3 + h.x) * .06f, q = y + h.Atama + .32f + b; Koma.Maru(new V3(h.x, q, h.z), .34f, 0xffd880, .6f, .8f); Koma.Maru(new V3(h.x, q, h.z), .10f, 0xfff4d0, 1, 1.8f, 1, .16f); } }
            if (tai.Count > 0 && Saki.miru && ba is Sekai && app.teikoku < .9f) Koma.Tomosu(new V3((Saki.x + tai[Math.Min(1, tai.Count - 1)].x) * .5f, ba.Taka(Saki.x, Saki.z) + 1.9f, Saki.z - 1.9f), 4.4f, 0xd4d8ff, .95f * (1 - app.teikoku) * M.C1(1.45f - Koma.yami[1] * 3.6f), .7f); if (mato_ && simesu > 0) Koma.Yuka(new V3(mato.x, ba.Taka(mato.x, mato.z) + .04f, mato.z), .35f, 0xffe0a0, simesu * .8f, .8f, 4); KakuMono(); if (ba is Sekai && Toudai) app.Toudai(app.teikoku); if (ba is Sekai) Moya(); Ue();
        }
        void Kirari(Yaku h, float y, float ut) { float k = M.Fr(ut * .5f + h.x); var p = new V3(h.x, y + .16f, h.z); Koma.Maru(p, .34f, 0x90e0ff, .30f + .2f * M.Sin(ut * 3 + h.x), 1); if (k < .35f) { float a = M.Sin(k / .35f * M.PI); Koma.Suji(p - new V3(0, .34f * a, 0), p + new V3(0, .42f * a, 0), .035f, .035f, 0xe8fbff, a, 2); Koma.Suji(p - new V3(.34f * a, 0, 0), p + new V3(.34f * a, 0, 0), .035f, .035f, 0xe8fbff, a, 2); } }
        /// <summary>夜の湿り気と、灯に寄る虫。灯りが消えると、蛍のように青い</summary>
        void Moya() { int c = (int)(E.Mix(0x80c8ff, 0xffe0b0, app.teikoku) & 0xffffff); c = (c & 255) << 16 | c & 0xff00 | c >> 16; for (int i = 0; i < 26; i++) { float s = i * 7.31f, x = cx + (M.Fr(M.Sin(s) * 43.7f + app.t * .004f * (i % 3 + 1)) - .5f) * 24, y = .8f + M.Fr(M.Sin(s * 1.7f) * 91.3f) * 4, z = 2 + M.Fr(M.Sin(s * 2.3f) * 57.1f) * 9; Koma.Maru(new V3(x + M.Sin(app.t * .7f + s) * .3f, y + M.Sin(app.t * .5f + s * 2) * .25f, z), .035f, c, (.35f + .35f * M.Sin(app.t * 1.3f + s)) * (.5f + .5f * app.teikoku), 1); } }
        void Ue()
        {
            bool tate = E.VW <= E.VH, jiyuu = na.Owari && !Katari.Aru && !app.Kawari; float x, y; uint fu = E.C(0x05060f);
            Sakeru(); foreach (var h in hito) { if (!h.miru || M.Abs(h.x - cx) > 14) continue; if (h.kimoT < 1.5f && h.kimo >= 0 && Koma.Doko(new V3(h.x, ba.Taka(h.x, h.z) + h.Atama + .12f, h.z), out x, out y)) { float k = M.Back(h.kimoT / .18f), a = M.C1((1.5f - h.kimoT) * 5); E.X(E.Get("fuki" + h.kimo), x, y, k, k, 0, E.C(0xffffff, a)); } if (h.tubu != null && h.tubuT < 3.4f && (h.hitori == null || tikaku == null || tikaku == h || !jiyuu) && Koma.Doko(new V3(h.x, ba.Taka(h.x, h.z) + h.Atama + .25f, h.z), out x, out y)) Obi(h, x, y); }
            if (osirase != null && osiT < 4.2f) { float a = (osiT < 0 ? 1 : M.C1(osiT * 5)) * M.C1((4.2f - osiT) * 3), w = M.Min(E.VW - 8, E.Haba(12, osirase) + 40); float oy = tate ? 74 : 40; E.Mado(E.Get("mado_usu"), E.VW * .5f - w / 2, oy, w, 26, 9, E.C(0xffffff, a)); E.Naka(12, E.VW * .5f, oy + 7, osirase, E.C(0xffeecc, a), E.C(0x05060f, a)); }
            if (meate != null && jiyuu) { float w = E.Haba(12, meate) + 40; E.Mado(E.Get("mado_usu"), 8, 8, w, 24, 9); E.Tri3(20, 20, E.C(0xffd890)); E.Moji(12, 30, 14, meate, E.C(0xffeecc), 9999, 0, fu); UeMono(8 + w + 6); }
            if (tikaku != null && jiyuu) { E.Mado(E.Get("mado_kuro"), bt.x, bt.y, bt.w, bt.h, 11); E.Naka(16, bt.x + bt.w / 2, bt.y + 2, tikaku.sirabe ? "しらべる" : "はなす", E.C(0xfff4dc)); if (Koma.Doko(new V3(tikaku.x, ba.Taka(tikaku.x, tikaku.z) + tikaku.Atama + (tikaku.sirabe ? .2f : .5f), tikaku.z), out x, out y) && !(tikaku.tubu != null && tikaku.tubuT < 3.4f)) { float w = E.Haba(12, tikaku.na), ny = Yokete(tikaku, x, y, w) - 14; E.Mado(E.Get("mado_usu"), x - w / 2 - 8, ny - 4, w + 16, 20, 9, E.C(0xffffff, .8f)); E.Naka(12, x, ny, tikaku.na, E.C(0xffffff), E.C(0x0a0e22)); } }
            if (utaT < utaN) { float a = M.C1(utaT * 1.6f) * M.C1((utaN - utaT) * 1.4f); E.Naka(16, E.VW * .5f, E.VH * .28f, uta, E.C(0xe8f0ff, a), E.C(0x0a0e22, a * .9f)); }
            if (daiT < 4.4f) { float a = M.C1(daiT * 1.4f) * M.C1((4.4f - daiT) * 1.4f); var s = E.Get("maku" + dai); E.D(s, E.VW * .5f, E.VH * .30f, E.C(0xffffff, a)); float w = s.w * .5f + 26; E.Hako(E.VW * .5f - w, E.VH * .30f + 52, w * 2 * M.Out(daiT / 1.6f), 1, E.C(0xffd890, a * .7f)); } UeMae();
        }
        /// <summary>めあての右に並べる物（聞いた声など）と、いちばん手前に出す物</summary>
        protected virtual void UeMono(float x) { } protected virtual void UeMae() { }
    }
}

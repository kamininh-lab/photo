// 敵の手、潮と光の帯、戦いの中の出来事（はじまり、かけつける二人、灯りのしるし、終わり）
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    public sealed partial class Tatakai
    {
        int dan, dante; bool siba, aizu, akariOn = true, mantase; int tomosibi, abura = -1; float inoru; Mono T; Yaku taore; public static int oikaze; int kTe, kTame, kYowa, kNami, kNerai, kSuu;      // dan = 二の戦いの段、akariOn = 灯守の灯りを かかげているか、tomosibi = 集まった町の灯り、abura = 油のこぼれた所、T = 味方の灯守、oikaze = 負けた後の手だすけ（選ぶたびに強くなる）、k… = 負けたわけを教えるための数
        bool mantaOn, mantaHito; V3 mantaP; float mantaK, mantaR;      // 空を飛ぶマンタ
        void Butai()
        {
            switch (ban)
            {
                case 1: B = Teki_("him", 3.1f, false); B.yasumi = "idle"; B.oy = 9; Teki_("tob", 1.4f, false); Teki_("tob", 4.9f, false, 1); break;
                case 2: taore = new Yaku("him", "", 50.2f, 11.2f) { sc = SC, tomosi = 1, sya = 1.5f }; taore.Su("down", 1); Teki_("ko", 1.8f, true); Teki_("ko", 3.8f, true, 1); Teki_("ko", 5.6f, true, 2); break;
                case 3: Teki_("moti", 2.0f, true); Teki_("moti", 4.6f, false, 1); Teki_("tob", 3.6f, true); break;
                case 4: B = Teki_("oo", 3.9f, true); T = new Mono { id = "him", e = "him", na = "灯守", hp = 1, mhp = 1, c = C, x0 = -1.1f, yasumi = "idle", hikaru = .13f, tomosi = 1, kage = 1.6f }; T.mx = T.x; T.mz = T.z = NZ + 1.9f; T.ura = true; T.Yasumu(); tomosibi = ki.erabi == 2 ? 1 : 0; if (ki.erabi == 1) B.mori = --B.mmori; Mura(tomosibi > 0); break;
            }
            Yowami();
        }
        static readonly string[] MURA = { "g2", "g8", "g1", "g0", "g6", "g3", "g4", "g5", "g10", "g9", "g7" }, MURANA = { "澪", "漁師", "魚屋のおばあさん", "孫", "町の書記", "若い母親", "数えている子", "荷運びの人", "町の女の人", "夜回りのおじさん", "釣りの少年" };
        /// <summary>手さげの灯りを持った町の人を、みなの後ろの波うちぎわへ。iru = はじめからいる</summary>
        void Mura(bool iru) { mura.Clear(); for (int i = 0; i < MURA.Length; i++) { float x = C - 2.5f - i * .86f, z = 14.5f + (i * 7 % 3) * .5f; var y = new Yaku(MURA[i], MURANA[i], iru ? x : x - 7 - i * .5f, z) { akari = true, kabe = false, sc = SC * .96f, akaK = i % 2 == 0 ? .42f : 0 }; mura.Add(y); if (!iru) { y.sx = x; y.sz = z; y.haya = 3.0f; y.iku = true; } } }
        /// <summary>大亀の弱点は、灯りを かかげているかで変わる</summary>
        void Yowami() { if (ban != 4) return; B.yowai[KAMA] = B.yowai[KATA] = akariOn; B.yowai[SIO] = B.yowai[HOSI] = !akariOn; }

        IEnumerator Iri() { siba = true; yield return Iri_(); siba = false; if (ki.kaze > 0) { Osirase("向かい風が、吹いている"); osiT = -1.2f; } else if (oikaze > 0) { Osirase(oikaze == 1 ? "追い風が、吹いている" : "強い追い風が、吹いている"); osiT = -1.2f; } }
        IEnumerator Iri_()
        {
            if (ban == 1)
            {
                A.mx = A.x - 1.0f * Yose; app.pg.Kyoku("nusi", 0); yield return .2f; B.oy = 9; tcx = X(1.3f); tcy = Tate ? 2.9f : 2.25f; tkyo = Tate ? 14 : 14.5f; B.Su("kama", 1, false); for (float t = 0; t < .7f; t += app.dt) { B.oy = 9 * (1 - M.In(t / .7f)); yield return null; } B.oy = 0; B.Yasumu(); Yurasu(1.2f); Oto("otiru"); app.Chiru(P(B), 40, 0xc0a080, 5, 6, .9f, .14f, .8f); yield return .8f;
                yield return Han("灯守", "夜ノ浜ニ、人影。……町ヘ、モドレ。", "k_surprise", "しゃべった……！", "灯守", "灯ヲ、タヤスナ。ソレガ、約束。"); Kihon(); yield return Sagaru(A, .5f); Narai("大波が来ると、波ぎわにいる者は、敵も味方も流される"); yield return .2f;
            }
            else if (ban == 2)
            {
                A.mx = A.x - 1.0f * Yose; app.pg.Kyoku("kage", 0); tcx = X(Tate ? 1.1f : 1.5f); tkyo = Tate ? 14.8f : 14; tcy = 1.6f; foreach (var m in mono) if (m.teki) m.mz = NZ + 5; for (float t = 0; t < 1.6f; t += app.dt) { foreach (var m in mono) if (m.teki) m.mz = M.Lerp(NZ + 5, Z(m), M.Out(t / 1.6f)); yield return null; } foreach (var m in mono) m.mz = Z(m); yield return Han("k_surprise", "なに、これ……！", "a_normal", "影だ。……澪さんの灯りのほうへ、歩いてる。", "k_serious", "通さない。……でも、なんだか。", "a_puzzled", "うん。……怒ってる目じゃ、ない。"); Kihon(); yield return Sagaru(A, .4f); Osirase("影の子は、ほどけると、海へ帰っていく"); osiT = -1.2f;
            }
            else if (ban == 3)
            {
                app.pg.Kyoku("kage", 1); tcx = X(4.0f); tkyo = 11.4f; tcy = Tate ? .5f : .95f; yield return .4f; yield return Han("灯持ち", "油、不足。油、不足。"); tcx = X(-.5f); tkyo = 15.4f; tcy = 1.2f; yield return Han("h_surprise", "わわっ、歩いてきた！", "灯持ち", "灯ヲ、ツナグ。芯ヘ、ハコブ。", "k_serious", "その びん、わたさないよ！"); Kihon(); yield return .3f; Osirase("光の帯が来ると、「光の中」に立つ者は焼かれる"); osiT = -1.6f;
            }
            else
            {
                app.pg.Kyoku("oo", 0); umi = umiM = -.3f; B.oy = -3.4f; tcx = X(3); tkyo = 15; tcy = 2.4f; yield return .8f; Oto("oonami", -5, .9f); for (float t = 0; t < 2.2f; t += app.dt) { B.oy = -3.4f * (1 - M.IO(t / 2.2f)); Yurasu(.22f); app.Chiru(new V3(B.mx + M.R(-3.5f, 3.5f), .1f, B.mz - .4f), 2, 0x70d8ff, 2.4f, 4, 1.1f, .13f); yield return null; } B.oy = 0; umiM = -.05f; Oto("naku"); yield return 1.2f; tcx = X(1.5f); tkyo = 17.6f; tcy = 1.9f; yield return Han("h_surprise", "で……っかい……。", "s_serious", "亀、です。……大きな、大きな。", "a_normal", "上がれなかった子たちが、ぜんぶ、集まったんだ。", "k_serious", "……帰り道、教えてあげなきゃ。"); Kihon(); yield return .4f; Osirase("灯りを かかげると刃が、かくすと潮と星が、よくとどく"); osiT = -2;
            }
        }
        void Narai(string s) { Osirase(s); osiT = -1.6f; naraiN++; }
        void Narau() { if (ban == 1) { if (naraiN == 1) Narai("左右で「力」をためて打つ。弱点に当てると、敵の守りがへる"); else if (naraiN == 2) Narai("守りをくずすと、敵は動けず、痛手が倍になる"); else if (naraiN == 3) Narai("紅の「ぶちかまし」で、敵を波ぎわへ押し出せる"); } }

        // ---- 敵の手 ----
        Mono Dare() { var l = nakama.FindAll(q => q.Ikiru); return l[(int)(Ran() * l.Count)]; } Mono Yowaki() { Mono o = null; foreach (var q in nakama) if (q.Ikiru && (o == null || q.hp / (float)q.mhp < o.hp / (float)o.mhp)) o = q; return o; }
        bool OoiRetu() { int n = 0, s = 0; foreach (var q in nakama) if (q.Ikiru) { if (q.nami) n++; else s++; } return n > s || n == s && Ran() < .5f; } void Modosu() { foreach (var q in nakama) if (q.Ikiru) q.Yasumu(); }
        void Nerau(int l, int kind, Mono m, string s) { nerau = l; neraiKind = kind; neraiM = m; Osirase(s); if (Kv(4) == 2) foreach (var q in nakama) if (q.Ikiru) { q.tikara = Math.Min(5, q.tikara + 1); app.Chiru(P(q, .8f), 10, 0xff9070, 1.5f, -1, .8f, .07f); } }
        void Kousen(Mono m, float z, int rgb, float hy = 1.4f) { float x1 = C - 9; suji.Add(new Suji { a = new V3(m.mx - 2, Ty(m.mx, z) + hy, z), b = new V3(x1, Ty(x1, z) + .5f, z), w = 1.1f, n = .6f, rgb = 0xfff0c0, kind = 0 }); suji.Add(new Suji { a = new V3(m.mx - 2, Ty(m.mx, z) + hy, z), b = new V3(x1, Ty(x1, z) + .5f, z), w = 2.0f, n = .7f, rgb = rgb, kind = 0 }); }
        /// <summary>その列にいる味方ぜんぶへ</summary>
        int Retu_(Mono m, int l, float bai) { int n = 0; foreach (var q in nakama) if (q.Ikiru && (l == 2 || q.nami == (l == 1))) { Ataru(m, q, -1, bai); n++; } return n; }
        IEnumerator Yoseru(Mono m, float x, float z, float s) { float x0 = m.mx, z0 = m.mz; for (float t = 0; t < s; t += app.dt) { m.mx = M.Lerp(x0, x, M.In(t / s)); m.mz = M.Lerp(z0, z, t / s); yield return null; } m.mx = x; m.mz = z; } IEnumerator Sagaru(Mono m, float s = .35f) { m.Yasumu(); float x0 = m.mx, z0 = m.mz; for (float t = 0; t < s; t += app.dt) { m.mx = M.Lerp(x0, m.x, M.IO(t / s)); m.mz = M.Lerp(z0, Z(m), t / s); yield return null; } m.mx = m.x; m.mz = Z(m); }

        IEnumerator Teki(Mono m)
        {
            Kihon(); if (!Tate) tcx = C - (nakama.Count > 2 ? .6f : -.1f); if (Naka && mitiru && m.nemuri == 0 && Ran() < .62f) { m.nemuri = 1; if (m.id == "tob") m.Su("neru", 1); } if (m.nemuri > 0) { if (!mitiru) { m.nemuri = 0; m.Yasumu(); } else { Osirase(m.na + "は、うとうとしている"); app.Chiru(P(m, 1.4f), 3, 0x90a0d0, .5f, -.4f, 1.2f, .08f); yield return .7f; yield break; } }
            if (m.id == "tob") yield return TekiTob(m); else if (m.id == "him") yield return TekiHim(m); else if (m.id == "ko") yield return TekiKo(m); else if (m.id == "fune") yield return TekiFune(m); else if (m.id == "moti") yield return TekiMoti(m); else yield return TekiOo(m); if (m.Ikiru && m.kuzure == 0) m.Yasumu(); Modosu();
        }
        IEnumerator TekiTob(Mono m) { var a = Dare(); m.te_++; WazaNa("照らす"); Oto("tob", 0, .8f, .4f); m.Su("utu", 3, false); for (float t = 0; t < .45f; t += app.dt) { m.yure = .4f; app.Chiru(P(m, 1.9f), 1, 0xffe0a0, 1, 0, .4f, .1f); yield return null; } var p = P(m, 1.9f) + new V3(-.3f, 0, -.2f); suji.Add(new Suji { a = p, b = P(a, .9f), w = .22f, n = .3f, rgb = 0xffe8b0, kind = 0 }); Oto("kousen", 0, .9f, .2f); yield return .06f; Ataru(m, a, -1, 1); yield return .5f; }
        IEnumerator TekiHim(Mono m)
        {
            if (m.hp < m.mhp / 2 && m.te_ < 100)
            {
                m.te_ += 100; WazaNa("灯をよぶ"); m.Su("yobu", 2, false); Oto("kane", 0, 1, .3f); yield return .7f; int n = Kazu("tob"); mono.RemoveAll(q => q.tobu && !q.Ikiru); foreach (var x in new[] { 1.4f, 4.9f }) { if (n >= 2) break; if (mono.Exists(q => q.tobu && M.Abs(q.x0 - x) < .1f)) continue; var t = Teki_("tob", x, false); n++; t.oy = 5; app.Chiru(P(t, 1), 20, 0xffd890, 3, 0, .8f, .1f); for (float u = 0; u < .35f; u += app.dt) { t.oy = 5 * (1 - M.Out(u / .35f)); yield return null; } t.oy = 0; } sio = Math.Max(1, sio - 1); yield return .3f; yield break;
            }
            if (nerau >= 0)
            {
                WazaNa("消えない灯"); m.Su("kazasu", 3); Oto("tamari", 0, 1, .2f); kurakuM = .5f; for (float t = 0; t < .6f; t += app.dt) { app.Chiru(P(m, 3.2f), 2, 0xffe8b0, 2, -1, .5f, .14f); yield return null; } m.Su("utu", 8, false); hikariA = .7f; hikariC = 0xfff0c8; Yurasu(2); Oto("taihou"); Kousen(m, nerau == 1 ? NZ : SZ, 0xff9a40); int l = nerau; nerau = -1; int at = Retu_(m, l, 2.9f); kNerai += at; if (at == 0) Osirase("だれもいない砂を、光が焼いた"); m.te_++; yield return .7f; kurakuM = 0; yield break;
            }
            if (m.te_ % 100 % 3 == 2) { int l = Dare().nami ? 1 : 0; WazaNa("灯りをためる"); m.Su("kazasu", 3); Oto("tamari", -3, .8f, .2f); for (float t = 0; t < .7f; t += app.dt) { app.Chiru(P(m, 3.2f), 1, 0xffd080, 2, 0, .5f, .12f); yield return null; } Nerau(l, 0, m, l == 1 ? "灯守は、波ぎわをねらっている" : "灯守は、砂の上をねらっている"); yield return .4f; yield break; }
            { var a = Dare(); int l = a.nami ? 1 : 0; WazaNa("灯ざおの払い"); m.Su("kama", 1, false); yield return .35f; Oto("hasiru", -6, 1, .2f); yield return Yoseru(m, a.mx + 3.3f, a.mz, .22f); m.Su("kama", 14, false); m.st = .07f; Oto("furu", -5); suji.Add(new Suji { a = P(a, .7f) + new V3(2.4f, .5f, -.4f), b = P(a, .5f) + new V3(-1.6f, -.1f, -.4f), w = .4f, n = .22f, rgb = 0xffd890, kind = 0 }); Retu_(m, l, 1); yield return .45f; yield return Sagaru(m); m.te_++; }
        }
        IEnumerator TekiKo(Mono m)
        {   // 波ぎわから砂へ、灯りのほうへ。たどりつくと、ぬくもりにすがる
            m.te_++; if (m.nami) { WazaNa("はいよる"); m.nami = false; Oto("zuzu", 5, .6f, .3f); float z0 = m.mz; for (float t = 0; t < .5f; t += app.dt) { m.mz = M.Lerp(z0, Z(m), M.IO(t / .5f)); yield return null; } m.mz = Z(m); yield return .2f; yield break; }
            var a = Yowaki() is Mono w && Ran() < .35f ? w : Dare(); WazaNa("すがりつく"); m.Su("tobi", 5, false); Oto("hasiru", 6, .7f, .2f); yield return Yoseru(m, a.mx + .7f, a.mz - .05f, .26f); Ataru(m, a, -1, 1); if (a.Ikiru && a.tikara > 0 && Ran() < .7f) { a.tikara--; Osirase(a.na + "の力が、一つすわれた"); app.Chiru(P(a, .8f), 10, 0xff8060, 1, -1, .8f, .08f); } yield return .4f; yield return Sagaru(m);
        }
        IEnumerator TekiFune(Mono m)
        {
            m.te_++; int k = m.te_ % 3; if (k == 1)
            {   // 砂の上にいる者を、波ぎわへすくい出す
                Mono a = nakama.Find(q => q.Ikiru && !q.nami) ?? Dare(); WazaNa("すくい上げる"); m.Su("sukuu", 1, false); Oto("naku", 5, .6f, .3f); yield return .4f; yield return Yoseru(m, a.mx + 1.5f, a.mz, .3f); Ataru(m, a, -1, 1.1f); if (a.Ikiru) { bool mae = a.nami; a.nami = true; float z0 = a.mz; for (float t = 0; t < .35f; t += app.dt) { a.mz = M.Lerp(z0, Z(a), M.IO(t / .35f)); a.oy = (a.id == "s" ? SOY : 0) + M.Sin(t / .35f * M.PI) * 1.2f; yield return null; } a.mz = Z(a); a.oy = a.id == "s" ? SOY : 0; if (!mae) Osirase(a.na + "が、波ぎわへ すくい出された"); } yield return .2f; yield return Sagaru(m);
            }
            else if (k == 2) { WazaNa("こぎよせる"); m.Su("kogu", 6); Oto("sio", -6, .8f, .3f); tkyo = 17; for (float t = 0; t < .8f; t += app.dt) { app.Chiru(P(m, .1f), 2, 0x6080c0, 2.5f, 3, .9f, .12f); yield return null; } sio = Math.Max(1, sio - 2); Osirase(mitiru ? "引き潮が、早まった" : "大波が、早まった"); yield return .5f; }
            else { WazaNa("とどかない灯"); m.Su("yura", 5); Oto("naku", 0, .8f, .3f); kurakuM = .6f; yield return .7f; for (int i = 0; i < 3; i++) suji.Add(new Suji { a = P(m, 1.2f), b = P(m, 1.2f), w = 2.5f + i * 2.4f, t = -i * .12f, n = .8f, rgb = 0x5060d0, kind = 2 }); Retu_(m, 2, .8f); yield return .5f; kurakuM = 0; }
        }
        IEnumerator TekiMoti(Mono m)
        {
            m.te_++; if (nerau >= 0 && neraiM == m && neraiKind == 1) { WazaNa("火をうつす"); m.Su("nageru", 5, false); Oto("hi", -3, 1, .2f); yield return .4f; int l = nerau; nerau = -1; neraiM = null; abura = -1; float z = l == 1 ? NZ : SZ; hikariA = .45f; hikariC = 0xff9040; Yurasu(1.3f); Oto("taihou", 4, .8f); for (int i = 0; i < 6; i++) app.Chiru(new V3(C - 1 - i * 1.5f, .2f, z), 12, i % 2 == 0 ? 0xff7a28 : 0xffc060, 3.4f, -3.5f, 1, .2f); int at = Retu_(m, l, 2.3f); kNerai += at; if (at == 0) Osirase("だれもいない床が、燃えた"); yield return .6f; yield break; }
            if (nerau < 0 && m.te_ % 2 == 1) { int l = OoiRetu() ? 1 : 0; WazaNa("油をまく"); m.Su("nageru", 3, false); Oto("sio", -8, .7f, .2f); yield return .35f; abura = l; for (int i = 0; i < 5; i++) app.Chiru(new V3(C - 1.5f - i * 1.5f, 1.2f, l == 1 ? NZ : SZ), 8, 0xd09030, 1.8f, 6, .8f, .12f); Nerau(l, 1, m, "油がこぼれた。「" + (l == 1 ? NN : NS) + "」が、次の火で燃える"); yield return .5f; yield break; }
            var a = Dare(); WazaNa("ぶつかる"); m.Su("aruku", 10); Oto("hasiru", 2, .8f, .2f); yield return Yoseru(m, a.mx + .9f, a.mz, .28f); Ataru(m, a, -1, 1); yield return .35f; yield return Sagaru(m);
        }
        /// <summary>油を持った灯持ちに、灼の炎が当たった</summary>
        IEnumerator Bakuhatu(Mono a) { if (!Naka || abura < 0) yield break; abura = -1; if (neraiKind == 1) { nerau = -1; neraiM = null; } Osirase("こぼれた油に、火がついた！"); hikariA = .6f; hikariC = 0xffa040; Yurasu(2); Oto("taihou", 2); foreach (var q in mono.ToArray()) if (q.teki && q.Ikiru) { app.Chiru(P(q, .6f), 30, 0xff8030, 6, -2, 1, .18f); Ataru(K, q, HI, 1.1f, 2); } yield return .4f; }
        IEnumerator TekiOo(Mono m)
        {
            if (nerau == 2)
            {
                nerau = -1; WazaNa("灯りを吸う"); m.Su("suu", 3, false); Taiji("suu"); Oto("naku", -5); kurakuM = .7f; for (float t = 0; t < 1.0f; t += app.dt) { if (akariOn) { var h = P(T, 2.7f); var p = V3.Lerp(h, P(m, 1.4f), M.R()); app.Chiru(p, 2, 0xffd080, .8f, -.2f, .5f, .14f); } Yurasu(.2f); yield return null; }
                if (akariOn) { kSuu++; akariOn = false; Yowami(); hikariA = .3f; hikariC = 0x4050c0; Yurasu(2); Oto("taihou", -7); Retu_(m, 2, 1.55f); if (m.kuzure == 0) m.mori = Math.Min(m.mmori, m.mori + 3); Osirase("灯りが、吸われた。大亀の守りが もどった"); } else { Osirase("大亀は、灯りを見うしなった"); m.Su("furu", 2, false); yield return .6f; Kezuru(m, 2); }
                yield return .7f; kurakuM = 0; m.te_++; yield break;
            }
            int k = m.te_ % 4; if (k == 1) { WazaNa("灯りを見ている"); m.Su("yura", 1); Oto("naku", 2, .7f); tcx = B.mx - 1.5f; tkyo = 13; yield return .7f; Nerau(2, 2, m, akariOn ? "大亀が、灯りを見つめている。……吸われる" : "大亀が、灯りをさがしている"); yield return .5f; yield break; }
            m.te_++; if (k == 3) { int n = Kazu("ko"); if (n < 2) { WazaNa("こぼれる影"); m.Su("furu", 4, false); Oto("zuzu", 3, .8f, .3f); mono.RemoveAll(q => q.id == "ko" && !q.Ikiru); foreach (var x in new[] { .4f, 1.9f }) { if (Kazu("ko") >= 2) break; if (mono.Exists(q => q.id == "ko" && M.Abs(q.x0 - x) < .1f)) continue; var t = Teki_("ko", x, true); t.hp = t.mhp = 220; t.hpm = 220; t.mz += 2; app.Chiru(P(t, .3f), 16, 0x6080ff, 2, 2, .8f, .1f); for (float u = 0; u < .3f; u += app.dt) { t.mz = Z(t) + 2 * (1 - u / .3f); yield return null; } t.mz = Z(t); } yield return .4f; yield break; } }
            if (k == 2 && m.hp < m.mhp * .6f) { WazaNa("大うねり"); m.Su("furu", 4, false); Oto("oonami", -3, .7f, .3f); tkyo = 18; yield return .6f; sio = Math.Max(1, sio - 3); Retu_(m, 1, .7f); Osirase(mitiru ? "引き潮が、早まった" : "大波が、早まった"); yield return .5f; yield break; }
            { int l = OoiRetu() ? 1 : 0; WazaNa("のしかかる"); m.Su("furu", 3, false); Oto("zuzu", -7, 1, .3f); yield return .4f; yield return Yoseru(m, m.x - 2.2f * Yose, (l == 1 ? NZ : SZ) + 1.2f, .3f); Yurasu(1.8f); Oto("otiru", -3); app.Chiru(P(m, .2f) + new V3(-2, 0, 0), 30, 0xa08868, 5, 5, .9f, .14f); Retu_(m, l, 1.25f); yield return .4f; yield return Sagaru(m, .5f); }
        }

        /// <summary>一回りの終わり。味方の灯守が動く</summary>
        IEnumerator Mawari()
        {
            if (ban != 4 || T == null || aizu) yield break; yield return .1f; Kihon(); if (akariOn) { WazaNa("灯守の灯ざお"); T.Su("utu", 6, false); Oto("kousen", -5, .9f, -.4f); var h = P(T, 2.7f); suji.Add(new Suji { a = h, b = P(B, 1.6f), w = .5f, n = .45f, rgb = 0xffe0a0, kind = 0 }); yield return .15f; int d = 70 + (int)(Ran() * 30); if (B.kuzure > 0) d *= 2; B.hp = Math.Max(B.mhp * 28 / 100, B.hp - d); B.siro = B.yure = 1; ji.Add(new Ji { p = P(B, 2.2f), s = d.ToString(), set = "dS", sc = 1 }); Oto("ataru", 0, 1, .3f); Kezuru(B, 1); yield return .5f; } else { WazaNa("灯守が かばう"); T.Su("mamoru", 2); var q = Yowaki(); if (q != null) { q.tate = true; suji.Add(new Suji { a = P(q, .9f), b = P(q, .9f), w = 1.4f, n = .8f, rgb = 0xffd080, kind = 3 }); } Oto("mamoru", -5); yield return .5f; } T.Yasumu();
        }

        // ---- 潮と、光の帯 ----
        IEnumerator Sio()
        {
            foreach (var m in mono) if (m.nure > 0) m.nure--; sio--; if (Naka) { if (sio > 0) { if (sio == 1 && !mitiru) { Osirase("大きなレンズが、回りはじめた……"); Oto("haguruma", 0, .7f); yield return .35f; } yield break; } yield return Obi(); yield break; }
            if (sio > 0) { if (sio == 1 && !mitiru) { Osirase("海が、静かになった……"); Oto("sizuka", 0, .7f); umiM = -.3f; yield return .35f; } yield break; }
            if (!mitiru)
            {
                mitiru = true; sio = P0; app.pg.Kyoku(KyokuNa, 1); Kihon(); tkyo += 1.4f; tcy = 2.1f; tcz = 12; yield return .3f; Oto("oonami"); Taiji("nami"); umiM = .95f; ookii = 1; for (float t = 0; t < .7f; t += app.dt) { Yurasu(.25f); for (int i = 0; i < 2; i++) app.Chiru(new V3(M.R(C - 7.5f, C + 7.5f), .9f, M.R(11.5f, 17)), 1, ban == 4 ? 0x60e0ff : 0xc0ecff, 3, 6, .8f, .14f); yield return null; }
                foreach (var m in mono.ToArray())
                {
                    if (!m.nami || !m.Ikiru || m.tobu && m.kuzure == 0 || m.id == "oo") continue; app.Chiru(P(m, .6f), 40, 0xa0e4ff, 6, 7, 1, .14f); m.nure = 4; if (m.teki) { int d = m.kuzure > 0 ? 170 : m.id == "ko" ? 130 : 95; m.hp = Math.Max(m.id == "ko" ? 0 : 1, m.hp - d); ji.Add(new Ji { p = P(m, 2), s = d.ToString(), set = "dT", sc = 1 }); m.siro = m.yure = 1; if (m.hp <= 0) Taoreru(m); else Kezuru(m, Kv(0) == 2 ? 3 : 2); } else if (mantase) { m.tikara = Math.Min(5, m.tikara + 1); app.Chiru(P(m, .2f), 16, 0x70ffe0, 2, -1, 1, .1f); } else { int d = m.mamoru ? 30 : 75; m.hp = Math.Max(1, m.hp - d); ji.Add(new Ji { p = P(m, 1.6f), s = d.ToString(), set = "dR", sc = 1 }); m.Su("hurt", 6, false); m.siro = 1; if (!m.mamoru) { kNami++; m.nami = false; Osirase(m.na + "は、砂の上へ流された"); } }
                }
                if (mantase) { mantase = false; Osirase("マンタの背に乗って、波をこえた"); } yield return .3f; foreach (var m in mono) { m.mz = Z(m); if (!m.teki && m.Ikiru) m.Yasumu(); } umiM = .46f; yield return .5f; Osirase("満ち潮：潮の技が強くなる"); Kihon();
            }
            else { mitiru = false; sio = P0; app.pg.Kyoku(KyokuNa, 0); umiM = -.05f; Taiji("hiki"); Oto("nami", -3, .9f); yield return .7f; Osirase("引き潮：炎が強くなる。" + (P0 == 8 ? "八" : "六") + "手で、次の大波"); }
        }
        string KyokuNa { get { return ban == 1 ? "nusi" : ban == 2 ? dan == 2 ? "saikai" : "kage" : ban == 3 ? "kage" : "oo"; } }
        float obiX = -99;
        IEnumerator Obi()
        {
            if (!mitiru)
            {
                Kihon(); tkyo += 1; Taiji("obi"); Oto("kousen", -8); Oto("haguruma", 3); for (float t = 0; t < .75f; t += app.dt) { obiX = C - 8 + 16 * t / .75f; Yurasu(.2f); yield return null; } obiX = -99; hikariA = .45f; hikariC = 0xffe8b0; foreach (var m in mono.ToArray()) { if (!m.nami || !m.Ikiru) continue; if (m.teki) { if (m.kuzure == 0) m.mori = Math.Min(m.mmori, m.mori + 1); continue; } if (mantase) continue; int d = m.mamoru ? 30 : 80; m.hp = Math.Max(1, m.hp - d); ji.Add(new Ji { p = P(m, 1.6f), s = d.ToString(), set = "dR", sc = 1 }); m.siro = 1; m.Su("hurt", 6, false); if (!m.mamoru) { kNami++; m.nami = false; Osirase(m.na + "は、物かげへ逃げこんだ"); } } if (mantase) { mantase = false; Osirase("マンタの影が、光をさえぎった"); } yield return .5f; foreach (var m in mono) { m.mz = Z(m); if (!m.teki && m.Ikiru) m.Yasumu(); } mitiru = true; sio = P0 - 2; kurakuK = 1; Taiji("kura"); Oto("kieru", 3, .7f); yield return .8f; Osirase("暗がり：機械は、うとうとする。炎の光は、起こしてしまう"); Kihon();
            }
            else { mitiru = false; sio = P0; kurakuK = 0; foreach (var m in mono) if (m.nemuri > 0) { m.nemuri = 0; if (m.kuzure == 0) m.Yasumu(); } Oto("haguruma"); hikariA = .3f; hikariC = 0xffe0a0; yield return .6f; Osirase("光が、もどってきた。八手で、次の光の帯"); }
        }
        float kurakuK, kurakuN;      // 塔の中の暗がり

        // ---- 戦いの中の出来事 ----
        IEnumerator Aima()
        {
            if (ban == 2)
            {
                if (dan == 0 && !TekiIru) { dan = 1; dante = kaisuu; mono.RemoveAll(q => q.teki && !q.Ikiru); yield return .5f; Kihon(); tcx = X(3); tkyo = 13; umiM = -.25f; Oto("naku"); yield return .8f; B = Teki_("fune", 4.0f, true); B.mz += 5; for (float t = 0; t < 1.4f; t += app.dt) { B.mz = Z(B) + 5 * (1 - M.Out(t / 1.4f)); yield return null; } B.mz = Z(B); Teki_("ko", 1.9f, true); Teki_("ko", 6.0f, true, 1); umiM = -.05f; yield return Han("影の舟人", "……ヒトツ、ガ……オワラナイ……。"); tcx = X(.5f); tkyo = 15.4f; tcy = 1.5f; yield return Han("a_puzzled", "……なにか、数えてる。", "k_serious", "蒼、くるよ！"); tugi.AddRange(mono.FindAll(q => q.teki && q.Ikiru && !tugi.Contains(q))); Kihon(); yield return .3f; }
                else if (dan == 1 && (!TekiIru || B.hp < B.mhp * .45f || kaisuu - dante >= 11 || K.hp < 90 || A.hp < 80)) yield return Kaketuke();
            }
            if (ban == 4)
            {
                if (tomosibi == 0 && B.hp < B.mhp * .68f) { tomosibi = 1; Mura(false); yield return .3f; tcx = C - 7; tkyo = 15; Oto("koe", -3); yield return Han("町の書記", "こちらです！　灯りのある人は、浜へ！", "魚屋のおばあさん", "ほら、じいさん、しゃんと持って。", "漁師", "うるせえ、持ってらあ。"); tomosiT = 0; Oto("koe"); foreach (var q in nakama) if (q.Ikiru) Iyasu(q, 120); kousaku = Math.Min(1, kousaku + .5f); Osirase("町の人の手さげ灯りが、浜に集まった"); yield return 1.2f; Kihon(); }
                if (B.hp <= B.mhp * .285f) yield return Sirusi();
            }
        }
        float tomosiT = 99;

        /// <summary>咲とひなたが、かけつける</summary>
        IEnumerator Kaketuke()
        {
            dan = 2; siba = true; nerau = -1; app.pg.Kyoku("", 0); if (B != null && B.Ikiru) { B.Su("sukuu", 1, false); } K.Su("hurt", 2, false); A.Su("hurt", 2, false); Kihon(); tcx = X(-2.4f); tkyo = 11; Yurasu(1); Oto("itai"); yield return .9f; yield return Han("k_serious", "はあ、はあ……。まだ、いける……！", "a_sad", "紅、うしろ——！"); kurakuM = .5f; yield return .3f;
            Oto("manta"); mantaOn = mantaHito = true; tcy = 4.6f; tcx = X(-3); tkyo = 15; tpitch = .02f; for (float t = 0; t < 1.5f; t += app.dt) { float u = t / 1.5f; mantaP = V3.Lerp(new V3(C - 24, 13, 30), new V3(C - 4, 5.2f, 13), M.IO(u)); mantaK = M.Lerp(.35f, 1, u); mantaR = -.12f; if (M.R() < .8f) app.Chiru(mantaP, 1, 0x80e8ff, 1, 0, 1.4f, .13f); yield return null; }
            kurakuM = 0; yield return Han("h_cheer", "いたーーーっ！！"); K.Su("surprise", 3, false); A.Su("surprise", 3, false); yield return .5f;
            tpitch = .17f; tcy = 2.2f; tcx = X(1); Oto("hasiru", -5); for (float t = 0; t < .55f; t += app.dt) { float u = t / .55f; mantaP = V3.Lerp(new V3(C - 4, 5.2f, 13), new V3(C + 12, 2.4f, 11), M.In(u)); mantaR = -.3f + u * .4f; app.Chiru(mantaP, 2, 0x80e8ff, 1.5f, 2, .9f, .15f); yield return null; }
            Oto("oonami", 6, .9f); Yurasu(2); hikariA = .5f; hikariC = 0xa0f0ff; foreach (var q in mono.ToArray()) if (q.teki && q.Ikiru) { app.Chiru(P(q, .6f), 34, 0x90f0ff, 7, 6, 1, .14f); int d = Math.Min(q.hp - 1, 160); if (d > 0) { q.hp -= d; ji.Add(new Ji { p = P(q, q.se * .7f), s = d.ToString(), set = "dT", sc = 1 }); } q.siro = q.yure = 1; q.Su("hurt", 5, false); q.mori = Math.Max(1, q.mori - 1); } yield return .8f;
            mantaOn = false; Futari(); foreach (var m in new[] { S, H }) m.mx = m.x - 7; S.oy = 3.4f; H.oy = 4; H.Su("jump", 6, false); Kihon(); tcx = X(-4); tkyo = 12; for (float t = 0; t < .7f; t += app.dt) { float u = M.Out(t / .7f); foreach (var m in new[] { S, H }) m.mx = M.Lerp(m.x - 7, m.x, u); S.oy = M.Lerp(3.4f, SOY, u); H.oy = 4 * (1 - u) + M.Sin(u * M.PI) * .8f; yield return null; } foreach (var m in new[] { S, H }) m.mx = m.x; S.oy = SOY; H.oy = 0; H.Su("land", 6, false); S.Yasumu(); Oto("asisuna"); K.ura = A.ura = true; yield return .5f;
            yield return Han("k_surprise", "……え。", "s_relief", "紅さん！　蒼さん！", "a_surprise", "大倉さん……ひなた……！？"); H.Su("taunt", 4); yield return Han("h_anger", "ずーっと見えてた灯りが、ふっと消えたの！　ふっと！", "h_cry", "そんなことするの、世界に、ふたりしか、いないでしょ……っ！"); K.Su("sad", 3); yield return .5f; yield return Han("k_sad", "ひなた……。", "h_grin", "話は、あと！　いまは——", "s_resolve", "四人、です。"); K.ura = A.ura = false; foreach (var q in nakama) { q.hp = Math.Max(q.hp, 1); Iyasu(q, q.mhp); q.tikara = Math.Max(q.tikara, 3); q.Yasumu(); } kousaku = 1; app.pg.Kyoku("saikai", 0); hikariA = .35f; hikariC = 0xffe0a0; yield return .7f;
            mono.RemoveAll(q => q.teki && !q.Ikiru); if (B == null || !B.Ikiru) B = Teki_("fune", 4.0f, true); B.hp = Math.Max(B.hp, 1900); foreach (var v in new[] { 1.9f, 6.0f }) if (!mono.Exists(q => q.id == "ko" && M.Abs(q.x0 - v) < .2f)) { var k = Teki_("ko", v, true); k.mz += 3; } for (float t = 0; t < .5f; t += app.dt) { foreach (var q in mono) if (q.id == "ko") q.mz = M.Tikaku(q.mz, Z(q), 8, app.dt); yield return null; } foreach (var q in mono) if (q.teki && q.Ikiru) { q.mz = Z(q); if (q.kuzure == 0) q.mori = q.mmori; for (int i = 0; i < ZN; i++) q.mieta[i] = true; q.Yasumu(); } jun.Clear(); Retu(tugi); tugi.RemoveAll(q => q.teki); sio = P0; if (mitiru) { mitiru = false; umiM = -.05f; } Kihon(); siba = false; Osirase("ひなたの「星砂の目」で、弱点がぜんぶ見える"); osiT = -1.2f;
        }

        // ---- 灯りの しるし：二つ光って、ひと休み ----
        public bool sirusi; bool tomori; float tomoriT; int sirN, sippai; float sirT;
        IEnumerator Sirusi()
        {
            nerau = -1; jun.Clear(); tugi.Clear(); app.pg.Kyoku("", 0); foreach (var m in mono.ToArray()) if (m.id == "ko" && m.Ikiru) { m.hp = 0; Taoreru(m); } B.Su("sizumu", 1, false); B.kuzure = 0; kurakuM = .3f; tcx = X(.3f); tkyo = 17.2f; tcy = 1.9f; Oto("naku", 0, 1, .2f); yield return 1.6f; B.Su("yura", 1.4f); yield return Han("h_surprise", "……止まった。", "s_trouble", "泣いて……います。この子。", "a_sad", "……さがしてるんだ。どこから上がればいいのか、ずっと。"); Modosu(); tcx = C - 4.1f; tkyo = 12; yield return .7f; T.Su("yobu", 2, false); yield return Han("灯守", "……灯ヲ。", "灯守", "灯ヲ、ドウ、スル。", "k_serious", "……。"); K.ura = true; yield return .5f; yield return Han("k_normal", "貸して。……いっしょに、やろう。"); K.ura = false; akariOn = false; T.Su("kazasu", 1); tcx = X(-1.2f); tkyo = 18.5f; tcy = 2.6f; tpitch = .12f; yield return .9f; sirusi = true; sirN = 0; sirT = 0; Osirase("押すと、ともる。はなすと、消える"); osiT = -2;
            bool hajime = true; float hint = 0; int dh = 0; while (true)
            {
                sirT += app.dt; hint += app.dt; tomoriT -= app.dt; bool osita = app.te.osu || app.te.kettei || bot > 0 && sirN < 2 && sirT > .9f; if (Katari.Aru) osita = false; if (tomori && tomoriT <= 0 && !app.te.ima) { tomori = false; Oto("kieru", 9, .25f); sirT = 0; }
                if (osita && !tomori) { tomori = true; tomoriT = .55f; sirN++; sirT = 0; hint = 0; Oto("tomosu", sirN == 1 ? 0 : sirN == 2 ? 5 : 6, 1); B.Su(sirN == 1 ? "yura" : "sizumu", 1, false); hikariA = .16f; hikariC = 0xffe0a0; suji.Add(new Suji { a = new V3(T.mx, .1f, NZ + 2), b = new V3(T.mx, .1f, NZ + 2), w = 9, n = 1.6f, rgb = 0xffd890, kind = 2 }); }
                if (!tomori && sirN == 2 && sirT > 2.5f) break;
                if (!tomori && sirN >= 3) { sirN = 0; sippai++; hajime = false; yield return .5f; Oto("naku", 3, .7f, .3f); B.Su("furu", 2, false); yield return 1.1f; B.Su("yura", 1.4f); if (sippai == 1) yield return Han("数えている子", "……ちがうよ。みっつめが、ある。"); else if (sippai == 2) { yield return Han("若い母親", "……この歌。"); Uta("ひとつ　ひかって　おきのふね", 4.5f); Oto("uta", 0, .8f); yield return 4.4f; Uta("ふたつ　ひかって　かえりみち", 4.5f); Oto("uta", 1, .8f); yield return 4.4f; Uta("みっつめは　ないよ　おやすみよ", 5.0f); Oto("uta", 2, .8f); yield return 4.4f; } else { Osirase("二つ光って、ひと休み"); osiT = -2; } sirT = 0; hint = 0; }
                if (!tomori && sirN == 1 && sirT > 4) { sirN = 0; sirT = 0; Oto("naku", 5, .5f, .3f); yield return Han("a_puzzled", "……いま、少しだけ、こっちを見た。", "a_normal", "つづきが、あるんだ。たぶん。"); }
                if (sirN == 0 && hint > 9 && !tomori) { hint = 0; dh++; if (dh % 2 == 1) { Uta("ひとつ　ひかって……", 3.4f); Oto("uta", 4, .6f); } else { Uta("ふたつ　ひかって……", 3.4f); Oto("uta", 5, .6f); } }
                yield return null;
            }
            sirusi = false; ki.itido = hajime ? 1 : 0; aizu = true; yield return .5f; Uta("おやすみよ", 3.6f); Oto("uta", 3, .8f); yield return 1.8f;
            app.pg.Kyoku("ake", 0); kurakuM = 0; tcx = X(2.4f); tkyo = 17; tcy = 2.8f; B.Su("hodoke", .6f, false); Oto("hodoke", -7); for (float t = 0; t < 4.2f; t += app.dt) { float u = t / 4.2f; for (int i = 0; i < 4; i++) app.Chiru(new V3(B.mx + M.R(-3.4f, 3.4f) * (1 - u * .3f), M.R(.1f, 2.8f), B.mz - .3f), 1, M.R() < .5f ? 0x80e8ff : M.R() < .5f ? 0xffe0a0 : 0x70a0ff, 1, -1.1f - u, 3.4f, .12f); B.kie = M.C1((u - .45f) * 1.9f); B.hikaru = .22f + u * .5f; yield return null; } B.hp = 0; B.kie = 1; yield return 1.4f;
        }
        string uta; float utaT = 99, utaN; void Uta(string s, float n) { uta = s; utaT = 0; utaN = n; }

        // ---- 終わり ----
        IEnumerator Kati()
        {
            kati = true; nerau = -1; hayasa = 1; if (ban == 1)
            {
                B.Su("hurt", 2, false); tomari = .3f; hikariA = 1; hikariC = 0xffffff; app.pg.Kyoku("", 0); Oto("kudaku", -6); tcx = X(2.5f); tkyo = 11; for (int i = 0; i < 6; i++) { app.Chiru(P(B, M.R(.6f, 3.4f)), 16, 0xffd890, 5, 4, 1, .12f); B.yure = 1; Yurasu(.6f); yield return .16f; } B.Su("kuzu", 2); foreach (var m in mono) if (m.tobu && m.Ikiru) { m.hp = 0; Taoreru(m); } foreach (var q in nakama) { if (!q.Ikiru) q.hp = 1; q.Yasumu(); } Taiji("kati"); yield return 1.8f; Kihon(); tkyo = 12.5f; tcx = X(-.2f);
                yield return Han("灯守", "……灯ヲ。……灯ヲ、タヤシタラ。", "灯守", "マタ、影ガ、来ル。……ミンナ、ネムレナイ。", "k_sad", "……この子、町を守ってたんだ。", "a_sad", "うん。……ずっと、ひとりで。"); yield return .5f; yield return Han("灯守", "マダ……居ル。沖ニ……マダ……。"); kurakuM = .9f; Oto("kieru"); B.Su("down", 1, false); B.hikaru = 0; app.Teikoku(0); yield return 1.6f;
                yield return Han("k_wonder", "……暗いね。", "a_normal", "うん。でも……聞こえる？"); Oto("nami", 0, .7f); yield return 1.8f; owari = true; app.Siruusu(4); app.Kae(new Maku2(0), 1.6f);
            }
            else if (ban == 2) { Taiji("kati"); app.pg.Kyoku("kati", 0); foreach (var q in nakama) { if (!q.Ikiru) q.hp = 1; q.Su(q.e == "h" ? "victory" : q.e == "s" ? "nori" : "win", 4); } yield return 1.9f; Kihon(); tcx = X(2); tkyo = 14; for (float t = 0; t < 2.2f; t += app.dt) { app.Chiru(new V3(C + M.R(-1, 7), .2f, M.R(12, 16)), 1, M.R() < .5f ? 0x80e0ff : 0xffe0a0, .5f, -.9f, 3, .10f); yield return null; } owari = true; app.Siruusu(6); app.Kae(new Maku3(0), .9f); }
            else if (ban == 3) { Taiji("kati"); app.pg.Kyoku("kati", 0); foreach (var q in nakama) { if (!q.Ikiru) q.hp = 1; q.Su(q.e == "h" ? "victory" : q.e == "s" ? "nori" : "win", 4); } yield return 1.9f; owari = true; app.Siruusu(9); app.Kae(new Maku4(1), .7f); }
            else { owari = true; app.Siruusu(12); app.Kae(new Maku5(1), 1.8f); }
            while (true) yield return null;
        }
        /// <summary>どうして負けたかを見て、蒼がひとこと言う</summary>
        string Sidou()
        {
            if (ban == 4 && kSuu > 0) return "うん。大亀が見つめたら、灯りを かくそう。"; if (kNerai >= 2 && kNerai >= kNami) return Naka ? "うん。油がこぼれた所から、はなれよう。" : "うん。灯守がねらった所を、空けよう。"; if (kNami >= 2) return Naka ? "うん。光の帯の前に、物かげへ下がろう。" : "うん。大波の前に、砂の上へ下がろう。";
            if (kTame * 4 < kTe) return "うん。左右で力をのせて、まとめて打とう。"; if (kYowa * 2 < kTe) return "うん。弱点の印を見て、打つ技を選ぼう。"; return "うん。傷が深い時は、「まもる」で息をつごう。";
        }
        IEnumerator Make()
        {
            ki.make++; app.pg.Kaku("kiroku", ki.Dasu()); app.pg.Kyoku("", 0); Taiji("make"); yield return 1.7f; K.Su("getup", 4, false); yield return .5f; A.Su("getup", 4, false); yield return .6f; yield return Han("k_sad", "……まだ、立てる。", "a_normal", Sidou()); yield return Katari.Erabu("どうする？", "もう一度、たたかう", ki.kaze > 0 ? "向かい風を、やめる" : "追い風をうけて、たたかう", "手前へ もどる"); owari = true; if (Katari.kotae == 1) { if (ki.kaze > 0) { ki.kaze = 0; app.pg.Kaku("kiroku", ki.Dasu()); } else oikaze = Math.Min(3, oikaze + 1); } if (Katari.kotae < 2) app.Kae(new Tatakai(ban)); else app.Kae(ban == 1 ? new Maku1(2) : ban == 2 ? new Maku2(1) : ban == 3 ? (Bamen)new Maku4(0) : new Maku5(0)); while (true) yield return null;
        }
    }
}

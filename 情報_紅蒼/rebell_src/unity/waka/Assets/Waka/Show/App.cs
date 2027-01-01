// 全体の流れ：題 → 会話 → 宵・夜半・暁 と、その間の会話 → 結び → 終わりのない夜。画面の切りかえは、花びらの幕
using System;

namespace Waka
{
    public sealed class App
    {
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool yubi, zen, oya; public int oto = 2, susumi, mita, mutu = 1, bestT, bestK, oboe; public float T; readonly int[] hosi = new int[3]; readonly string[] sodati = { "", "", "", "" }; float w0, h0; public bool sousa { get { return false; } } uint seed = 20270101;
        public const string MIHON = "25,0,0,5,4,0,5,0,0,0,2,0,0,0,3,0,0,0,0,0,0";
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Katari.sirazu = pg.Yomu("sirazu") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei(0) { app = this }; ima.Hajime(); makuT = .5f; }

        // ---- 流れ ----
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .7f, 0, 0); } uint Seed() { seed = seed * 1664525 + 1013904223 + (uint)(T * 1000); return seed; }
        public void KaiwaHe(string na) { Kaeru(() => new Hanasi(na)); } public void KaiwaOwari(string na) { if (na == "musubi") { susumi = 3; mita = 1; Oboeru(); Siraseru(); Dai(); if (oya) pg.Yobu("clear"); } else MakuHe(na == "hajime" ? 0 : na[3] - '0'); }
        /// <summary>幕へ。0 宵、1 夜半、2 暁、3 終わりのない夜</summary>
        public void MakuHe(int n) { string s = n == 0 || n == 3 ? "" : sodati[n]; if (n > 0 && n < 3 && s == "") s = n == 1 ? "13,0,0,4,2,0,3,0,0,0,1,0,0,0,1,0,0,0,0,0,0" : MIHON; Kaeru(() => new Tatakai(n, mutu, s, Seed())); } public void Mou(Tatakai d, int m) { mutu = m; Oboeru(); MakuHe(d.no); }
        public void Dai() { Kaeru(() => new Daimei(0)); } public void Tugi(Tatakai d) { KaiwaHe(d.no == 2 ? "musubi" : "ato" + (d.no + 1)); }
        /// <summary>幕がすんだ。返り：これまでで、いちばんか</summary>
        public bool Kekka(Tatakai d, int h) { bool sin = false; if (d.no == 3) { int s = (int)d.k.t; sin = s > bestT && bestT > 0; if (s > bestT) { bestT = s; bestK = d.k.kazu; } } else { sin = h > hosi[d.no]; hosi[d.no] = Math.Max(hosi[d.no], h); susumi = Math.Max(susumi, Math.Min(2, d.no + 1)); if (d.no < 2) sodati[d.no + 1] = d.k.Dasu(); } Oboeru(); Siraseru(); return sin; }
        public void Oboe(int i) { oboe |= 1 << i; Oboeru(); }
        // ---- 本体（REBELL の地図）から開かれている時 ----
        public int Hosisu { get { return hosi[0] + hosi[1] + hosi[2]; } } /// <summary>0 = D 〜 4 = S</summary>
        public int Hyouka() { int s = Hosisu; return s >= 9 ? 4 : s >= 7 ? 3 : s >= 5 ? 2 : s >= 4 ? 1 : 0; } void Siraseru() { if (mita > 0) pg.Yobu("kekka " + Hyouka() + " " + Hosisu + " " + bestT + " " + bestK); } public void Chizu() { pg.Yobu("quit"); } public int Hosi(int n) { return hosi[n]; } public bool Aku(int n) { return zen || (n == 3 ? mita > 0 : n <= susumi); }

        // ---- 覚え書き ----
        public void Oboeru() { pg.Kaku("yoru", "1|" + susumi + "|" + oto + "|" + mita + "|" + mutu + "|" + hosi[0] + "|" + hosi[1] + "|" + hosi[2] + "|" + bestT + "|" + bestK + "|" + oboe + "|" + sodati[1] + "|" + sodati[2]); }
        void Omoidasu() { try { var a = (pg.Yomu("yoru") ?? "").Split('|'); if (a.Length < 13 || a[0] != "1") return; susumi = Math.Max(0, Math.Min(3, int.Parse(a[1]))); oto = int.Parse(a[2]) & 3; mita = int.Parse(a[3]); mutu = Math.Max(0, Math.Min(2, int.Parse(a[4]))); for (int i = 0; i < 3; i++) hosi[i] = Math.Max(0, Math.Min(3, int.Parse(a[5 + i]))); bestT = int.Parse(a[8]); bestK = int.Parse(a[9]); oboe = int.Parse(a[10]); sodati[1] = a[11]; sodati[2] = a[12]; } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; } public void Mutu() { mutu = (mutu + 1) % 3; Oboeru(); } public string Mutuji() { return mutu == 0 ? "やさしい" : mutu == 1 ? "ふつう" : "きびしい"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; if (te.osu || te.ugoku) yubi = te.yubi; else if (te.hidariOsu || te.migiOsu || te.sitaOsu || te.ueOsu || te.kettei) yubi = false; if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .5f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .5f; } if (makuT > 1.05f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .7f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = false; } if (te.oto) Oto(); var b = ima as Tatakai; if (b != null) b.Yubi(te); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku(); E.dx = E.dy = 0; if (makuT < 0) return;
            // 幕：夜の色の帯が、ななめに走り、花びらが舞う
            bool iri = makuT < .5f; float k = iri ? makuT / .42f : 1 - (makuT - .55f) / .5f; if (k <= 0) return; int n = (int)(E.VH / 20) + 1; for (int i = 0; i < n; i++) { float q = M.IO(M.C1(k * 1.6f - (iri ? i : n - i) / (float)n * .6f)), w = (E.VW + 40) * q; if (w > 0) { float x = iri ? 0 : E.VW - w; E.Hako(x, i * 20, w, 20, E.C(i % 2 == 0 ? 0x160e34 : 0x120a2c)); E.X(E.fg, E.Get("ha" + (i & 3)), iri ? w : x, i * 20 + 10, 2, 2, T * 6 + i); } }
        }
    }

    /// <summary>題の画面、幕えらび、歌の帖</summary>
    public sealed class Daimei : Bamen
    {
        readonly Hama hm = new Hama(); readonly Tubu tb = new Tubu(); Erabu er; int dan, cho; readonly int dan0; float danT; public Daimei(int dan) { dan0 = dan; }
        public override void Hajime() { app.pg.Kyoku("daimei", 0); hm.maku = .5f; if (app.mita > 0) { hm.ao = 0; hm.ake = .35f; } Narabi(dan0); }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); int n = app.susumi; bool mita = app.mita > 0; if (d == 0) { if (n > 0 && !mita) er.Add("tuduki", "つづきから"); er.Add("hajime", n > 0 ? "はじめから" : "はじめる"); if (n > 0 || app.zen) er.Add("maku", "幕を えらぶ"); if (app.Aku(3)) er.Add("m3", "終わりなき夜"); er.Add("cho", "歌の帖").Add("mutu", "むずかしさ", () => app.Mutuji()).Add("oto", "音", () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (mita && app.Aku(3)) er.ima = 2; return; }
            if (d == 1) { for (int i = 0; i < 3; i++) er.Add("m" + i, app.Aku(i) ? new[] { "宵", "夜半", "暁" }[i] : "？？？"); if (mita || app.zen) er.Add("musubi", "結び"); er.Add("modoru", "もどる"); er.ima = Math.Min(2, n); return; } er.Add("mae", "まえ").Add("modoru", "もどる").Add("ato", "つぎ"); er.ima = 2;
        }
        void Naraberu() { bool tate = Hama.Tate; float c = E.VW * .5f + (tate || dan > 0 ? 0 : 42); if (dan == 0) { int n = er.b.Count; if (tate) er.Tate(c, E.VH * .40f, 200, 30, 7); else if (n > 5) { for (int i = 0; i < n; i++) { var q = er.b[i]; q.w = 172; q.h = 26; q.x = c - 178 + (i % 2) * 184; q.y = 196 + i / 2 * 33; if (i == n - 1 && n % 2 == 1) q.x = c - 86; } } else er.Tate(c, 176, 190, 26, 6); } else if (dan == 1) er.Tate(c - (dan == 1 ? 30 : 0), M.Floor(E.VH * .5f) - 62, 170, 28, 9); else er.Yoko(c, E.VH * .5f + 128, 100, 26, 10); }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hm.Susumu(dt); tb.Susumu(dt); if (M.R() < dt * 2.2f) tb.Hana(M.R(0, E.VW), -4); Naraberu(); if (t < .7f || danT < .15f) return; if (te.modoru && dan > 0) { Narabi(0); return; } if (dan == 2) { if (te.hidariOsu) { cho = (cho + 11) % 12; te.hidariOsu = false; app.pg.Oto("fuda", 0, .5f, 0, 0); } if (te.migiOsu) { cho = (cho + 1) % 12; te.migiOsu = false; app.pg.Oto("fuda", 0, .5f, 0, 0); } }
            var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "hajime") app.KaiwaHe("hajime"); else if (r == "tuduki") app.KaiwaHe(app.susumi == 0 ? "hajime" : "ato" + Math.Min(2, app.susumi)); else if (r == "maku") Narabi(1); else if (r == "cho") Narabi(2); else if (r == "mae") cho = (cho + 11) % 12; else if (r == "ato") cho = (cho + 1) % 12; else if (r == "musubi") app.KaiwaHe("musubi"); else if (r == "modoru") Narabi(0); else if (r == "oto") app.Oto(); else if (r == "mutu") app.Mutu(); else if (r == "oya") app.Chizu(); else { int n = r[1] - '0'; if (app.Aku(n)) app.MakuHe(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        public override void Kaku()
        {
            bool tate = Hama.Tate; float c = M.Floor(E.VW * .5f); hm.Kaku(); float kx = M.Floor(tate ? E.VW * .5f : E.VW * .5f - 226), ky = tate ? E.VH - 34 : E.VH - 14; hm.Kage(kx, ky, 2.4f); E.D(E.bg, E.Get("KB_moon"), kx, ky); if (!tate) { float tx = E.VW * .5f + 262; hm.Kage(tx, ky - 6); E.D(E.bg, E.Get(((int)(t * 1.3f) & 3) == 0 ? "t27" : "t28"), tx, ky - 6, E.SIRO, 0, 0, true); } tb.Kaku(); if (dan == 2) { Cho(c); return; }
            E.Hako(0, 0, E.VW, E.VH, E.C(0x0a0620, dan == 1 ? .5f : tate ? .30f : .14f)); var z = E.Get("daiji"); float sc = Math.Min(1, (E.VW - 6) / z.w), ly = tate ? M.Floor(E.VH * .12f) : 42, yu = M.Floor(M.Sin(t) * 1.6f + .5f), q = M.C1((t - .2f) / .5f); if (dan == 0 && !tate) c += 42; if (dan == 0) { if (sc >= 1) E.D(E.fg, z, c, ly + yu, E.C(0xffffff, q), 0, (int)(200 * (1 - q))); else E.X(E.fg, z, c, ly + yu, sc, sc, 0, E.C(0xffffff, q)); float a = M.C1((t - .7f) * 3); E.Naka(12, c, ly - 18, "第五章　志布志　寄り道", E.C(0xe8dcff, a), E.C(0x0a0616, a)); if (app.bestT > 0) E.Naka(12, c, tate ? E.VH * .40f - 22 : 168, "いちばん 長い 夜　" + app.bestT / 60 + "分" + (app.bestT % 60).ToString("00") + "秒", E.C(0xffe97c), E.C(0x0a0616)); }
            else { E.FutoNaka(c, E.VH * .5f - 100, "幕を えらぶ", 0xffffff, 0xffe97c, 0x2a1456); for (int n = 0; n < 3; n++) for (int j = 0; j < 3; j++) E.D(E.Get(j < app.Hosi(n) ? "hosis1" : "hosis0"), er.b[n].x + er.b[n].w + 16 + j * 17, er.b[n].y + 14); }
            er.Kaku(M.C1((t - .6f) * 4)); if (app.zen) E.Naka(12, c, E.VH - 15, "確かめ用（ぜんぶの幕が ひらいています）", E.C(0xe8dcff, .9f), E.C(0x0a0616, .8f));
        }
        /// <summary>歌の帖：結んだ歌の、ことばと心</summary>
        void Cho(float c)
        {
            E.Hako(0, 0, E.VW, E.VH, E.C(0x08051c, .7f)); float w = Math.Min(360, E.VW - 16), h = 236, x = c - w * .5f, y = M.Floor(E.VH * .5f) - 122; E.Mado(E.Get("fuda1"), x, y, w, h, 14); bool on = app.zen || (app.oboe >> cho & 1) == 1; uint s = E.C(0x2a1a40), u = E.C(0x8a78a0); E.FutoNaka(c, y - 26, "歌の帖　" + (cho + 1) + "/12", 0xffffff, 0xffe97c, 0x2a1456);
            if (cho < 8) { var q = Uta.ZEN[cho]; E.D(E.Get("mon" + cho), x + 26, y + 26); for (int j = 0; j < 5; j++) E.Tate(16, c + 62 - j * 31, y + 18 + j % 2 * 5, on ? q.ku[j] : "・・・・・".Substring(0, 5), on ? s : u, 17); if (on) { E.Naka(12, c, y + 166, q.hito, u); int i = 0; foreach (var l in Moji.Oru(12, q.imi, w - 30).Split('\n')) E.Naka(12, c, y + 185 + i++ * 15, l, s); } else E.Naka(12, c, y + 186, "結びの 句まで 育てると、ここに のこる", u); }
            else { var q = Honka.ZEN[cho - 8]; E.D(E.Get("mon" + q.a), c - 18, y + 28); E.D(E.Get("mon" + q.b), c + 18, y + 28); E.Naka(12, c, y + 46, "本歌取り", E.C(0xb01850)); if (on) E.D(E.Get("na" + (cho - 5)), c, y + 112, E.C(0xffc8e4)); else E.Naka(16, c, y + 100, "？？", u); int i = 0; foreach (var l in Moji.Oru(12, on ? q.waza : "二首を 結んだ 時に、生まれる 奥義", w - 30).Split('\n')) E.Naka(12, c, y + 182 + i++ * 15, l, on ? s : u); } er.Kaku();
        }
    }
}

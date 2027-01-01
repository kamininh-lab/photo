// 全体の流れ：題 → 会話と 12 面 → 夜明けの道 → 結び。画面の切りかえは、ひし形の幕
using System;

namespace Todoke
{
    public sealed class App
    {
        public const int MEN = 12;
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool sousa, yubi, zen, oya; public int oto = 2, susumi, mita; public float T; public static float Toki; readonly int[] hosi = new int[MEN + 1]; float w0, h0;
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei(0) { app = this }; ima.Hajime(); makuT = .5f; }

        // ---- 流れ ----
        /// <summary>n 面のあとの場面（0 = はじまり）</summary>
        static readonly string[] ATO = { "hajime", "ato1", "ato2", "ato3", "ato4", "ato5", "ato6", "ato7", "ato8", "ato9", "ato10", "ato11", "ato12" };
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .7f, 0, 0); }
        public void KaiwaHe(string na) { if (na == "musubi") Kaeru(() => new Musubi()); else Kaeru(() => new Kaiwa(na)); } public void KaiwaOwari(string na) { MenHe(Array.IndexOf(ATO, na) + 1); }
        public void Hajimeru() { KaiwaHe(ATO[0]); } public void Tuduki() { KaiwaHe(ATO[Math.Min(susumi, MEN)]); } public void MenHe(int no) { Kaeru(() => new Dai(no > MEN ? Men.ASA : Men.ZEN[no - 1])); }
        public void Mou(Dai d) { Kaeru(() => new Dai(d.men, true)); } public void Dai() { Kaeru(() => new Daimei(0)); } public void MenErabi() { Kaeru(() => new Daimei(1)); } public void Tugi(Dai d) { KaiwaHe(ATO[d.men.no]); }
        public void Kekka(Dai d) { if (d.men.asa) return; int n = d.men.no; for (int i = 0; i < 3; i++) if (d.b.Hosi(i)) hosi[n] |= 1 << i; susumi = Math.Max(susumi, n); Oboeru(); Siraseru(); }
        /// <summary>結びまで見た</summary>
        public void Musunda() { susumi = MEN; mita = 1; Oboeru(); Siraseru(); }
        // ---- 本体（REBELL の地図）から開かれている時 ----
        public int Hosisu { get { int s = 0; for (int n = 1; n <= MEN; n++) for (int j = 0; j < 3; j++) s += hosi[n] >> j & 1; return s; } }
        /// <summary>0 = D 〜 4 = S。星 36 のうち、32・26・20・14 が目安</summary>
        public int Hyouka() { int s = Hosisu; return s >= 32 ? 4 : s >= 26 ? 3 : s >= 20 ? 2 : s >= 14 ? 1 : 0; } void Siraseru() { if (mita > 0) pg.Yobu("kekka " + Hyouka() + " " + Hosisu); }
        public void Chizu() { pg.Yobu("quit"); } public void Oeru() { if (oya) pg.Yobu("clear"); } public int Hosi(int n) { return hosi[n]; } public bool Aku(int n) { return zen || n <= susumi + 1; }
        static int mihonNo; public void Mihon() { int n = mihonNo++ % 2 == 0 ? 4 : 6; Kaeru(() => { var d = new Dai(Men.ZEN[n - 1], true) { mihonAsobi = true }; d.Makaseru(1); return d; }); }

        // ---- 覚え書き ----
        public void Oboeru() { var s = "1|" + susumi + "|" + oto + "|" + mita; for (int i = 1; i <= MEN; i++) s += "|" + hosi[i]; pg.Kaku("yoru", s); }
        void Omoidasu() { try { var a = (pg.Yomu("yoru") ?? "").Split('|'); if (a.Length < 4 + MEN || a[0] != "1") return; susumi = Math.Max(0, Math.Min(MEN, int.Parse(a[1]))); oto = int.Parse(a[2]) & 3; mita = int.Parse(a[3]); for (int i = 1; i <= MEN; i++) hosi[i] = int.Parse(a[3 + i]) & 7; } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; Toki = T; if (te.osu || te.ugoku) yubi = te.yubi; else if (te.hidariOsu || te.migiOsu || te.sitaOsu || te.ueOsu) yubi = false; if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .5f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .5f; } if (makuT > 1.05f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .7f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = false; } if (te.oto) Oto(); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku();
            // 幕：花の咲くように、左から右へひし形が開いて夜をうめ、また閉じていく
            if (makuT >= 0) { bool iri = makuT < .5f; float k = iri ? makuT / .44f : 1 - (makuT - .55f) / .48f; if (k <= 0) return; if (k >= 1) { E.Hako(0, 0, E.VW, E.VH, E.C(0x0a1030)); return; } var s = E.Get("ten"); int m = (int)(E.VW / 40) + 2, n = (int)(E.VH / 40) + 2; for (int j = 0; j < n; j++) for (int i = 0; i < m; i++) { float d = (iri ? i : m - i) / (float)m * .55f + j / (float)n * .12f, q = M.C1((k * 1.3f - d) / .6f); if (q <= 0) continue; float w = q * 62, x = i * 40, y = j * 40; Hisi(x, y, w * .72f); if (q < .8f) E.X(E.Get((i + j) % 2 == 0 ? "hana1" : "hana0"), x, y, Math.Min(1, q * 2), Math.Min(1, q * 2)); } }
        }
        static void Hisi(float x, float y, float r) { for (float a = -r; a < r; a += 4) { float h = r - M.Abs(a + 2); if (h > 0) E.Hako(x + a, M.Floor(y - h), 4, M.Floor(h * 2), E.C(0x0a1030)); } }
    }

    /// <summary>題の画面と、面えらび</summary>
    public sealed class Daimei : Bamen
    {
        readonly Keshiki ks = new Keshiki("misaki"); readonly Hina h = new Hina(true); readonly Tubu tb = new Tubu(); Erabu er; int dan; readonly int dan0; float danT, hima, uT = 5; int un; public Daimei(int dan) { dan0 = dan; }
        public override void Hajime() { app.pg.Kyoku("daimei", 0); ks.akari = 1 - .9f * app.susumi / App.MEN; if (app.mita > 0) ks.asa = 1; h.Fudan("matu"); Narabi(dan0); }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); int n = app.susumi; bool mita = app.mita > 0; if (d == 0) { if (n > 0 && !mita) er.Add("tuduki", "つづきから").Add("hajime", "はじめから"); else er.Add("hajime", mita ? "はじめから" : "はじめる"); if (n > 0 || app.zen) er.Add("men", "面を えらぶ"); er.Add("oto", "音", () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (mita) er.ima = 1; return; }
            for (int i = 1; i <= App.MEN; i++) er.Add("m" + i, app.Aku(i) ? i + "　" + Men.ZEN[i - 1].na : i + "　？？？"); er.Add("modoru", "もどる"); if (mita || app.zen) er.Add("asa", "朝の 道"); er.ima = Math.Min(n, App.MEN - 1);
        }
        void Naraberu(out float x, out float y, out float w, out float hh)
        {
            bool tate = E.VW <= E.VH; w = tate ? Math.Min(348, E.VW - 8) : 616; hh = tate ? 450 : 290; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f) + 2; er.gyo = tate ? 0 : 6; for (int i = 0; i < App.MEN; i++) { var q = er.b[i]; q.w = tate ? 250 : 226; q.h = 25; q.x = x + 26 + (tate ? 0 : i / 6 * 292); q.y = y + 40 + (tate ? i : i % 6) * 30; }
            int m = er.b.Count - App.MEN; float bw = 130, s = m * bw + (m - 1) * 10; for (int i = 0; i < m; i++) { var q = er.b[App.MEN + i]; q.w = bw; q.h = 26; q.x = x + (w - s) * .5f + i * (bw + 10); q.y = y + hh - 36; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hima = te.osu || te.ugoku || te.ima || te.kettei || te.ueOsu || te.sitaOsu || te.hidariOsu || te.migiOsu || te.modoru || te.oto ? 0 : hima + dt; if (hima > 24 && dan == 0) { hima = -99; app.Mihon(); } bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); ks.waki = 330; ks.ageru = tate ? 20 : -14; ks.Susumu(dt); tb.Susumu(dt); h.x = tate ? c + 20 : c + 150; h.y = E.VH - (tate ? 40 : 26); h.Susumu(dt);
            if ((uT -= dt) < 0) { uT = M.R(5, 9); var z = new[] { "yubi", "hirogeru", "mau", "kaku", "tere" }[un++ % 5]; h.Do(z, 1.8f); if (z == "mau") tb.Hajike(h.x, h.y - 40, 14, 60); } if (M.R() < dt * .8f) tb.Hana(M.R(0, E.VW), -4);
            if (dan == 0) er.Tate(tate ? c : c - 110, tate ? E.VH * .5f - 10 : E.VH * .5f + (er.b.Count > 4 ? 0 : 12), 176, tate ? 32 : 26, 6); else { float a, b, w, hh; Naraberu(out a, out b, out w, out hh); } if (t < .7f || danT < .15f) return; if (te.modoru && dan == 1) { Narabi(0); return; }
            var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "hajime") app.Hajimeru(); else if (r == "tuduki") app.Tuduki(); else if (r == "men") Narabi(1); else if (r == "asa") app.MenHe(App.MEN + 1); else if (r == "modoru") Narabi(0); else if (r == "oto") app.Oto(); else if (r == "oya") app.Chizu(); else { int n = int.Parse(r.Substring(1)); if (app.Aku(n)) app.MenHe(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        public override void Kaku()
        {
            bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); ks.Kaku(); h.Kaku(); tb.Kaku(); ks.Mae(); if (dan == 1) { MenKaku(); return; }
            // 題字：左の字から、花がひらくように出る
            var s = E.Get("daiji"); float ly = tate ? M.Floor(E.VH * .17f) : 42, yu = M.Floor(M.Sin(t) * 1.6f + .5f); for (int i = 0; i < 22; i++) { float k = M.C1((t - .25f - i * .035f) / .35f); if (k <= 0) continue; float w = Math.Min(18, s.w - i * 18); E.Cut(E.fg, s, i * 18, 0, w, s.h, c - s.w * .5f + i * 18, ly + yu - M.Floor((1 - M.Out(k)) * 14), E.C(0xffffff, k), 0, (int)(200 * (1 - k))); if (k < .2f && M.R() < .3f) tb.Hana(c - s.w * .5f + i * 18, ly + 50, 46); }
            float a = M.C1((t - .9f) * 3); E.Naka(12, c, ly - 16, "第四章　与論　寄り道", E.C(0xffe0d4, a), E.C(0x05060f, a)); er.Kaku(M.C1((t - .8f) * 4)); if (app.zen) E.Naka(12, c, E.VH - 15, "確かめ用（ぜんぶの面が ひらいています）", E.C(0xb8d4e0, .9f), E.C(0x05060f, .8f));
        }
        void MenKaku()
        {
            float x, y, w, hh; Naraberu(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .5f * M.C1(danT * 5))); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.Futo(x + 20, y + 12, "面を えらぶ", 0xffffff, 0xffe97c, 0x0c1a44); er.Kaku(M.C1(danT * 5)); for (int n = 1; n <= App.MEN; n++) { var q = er.b[n - 1]; if (!app.Aku(n)) { E.Hako(q.x + 3, q.y + 3, q.w - 6, q.h - 6, E.C(0x05060f, .45f)); continue; } for (int j = 0; j < 3; j++) { bool on = (app.Hosi(n) >> j & 1) != 0; E.D(E.Get(on ? "hosis1" : "hosis0"), q.x + q.w + 11 + j * 14, q.y + 13); } } string s = "★ " + app.Hosisu + "/36"; E.Moji(12, x + w - 20 - E.Haba(12, s), y + 17, s, E.C(0xffe97c), 9999, 0, E.C(0x05060f));
        }
    }
}

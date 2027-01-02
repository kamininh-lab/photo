// 全体の流れ：題 → はじまり → 10 面と、その間の会話 → 結び。画面の切りかえは、寄せる波の幕
using System;

namespace Siomati
{
    public sealed class App
    {
        public const int MEN = 10, YORU = 11;
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool yubi, zen, oya; public int oto = 2, susumi, mita, best; public float T; public static float Toki; readonly int[] hosi = new int[MEN + 1], make = new int[14]; float w0, h0; public bool sousa { get { return false; } }
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei(0) { app = this }; ima.Hajime(); makuT = .5f; }

        // ---- 流れ ----
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .7f, 0, 0); pg.Yobu("yasumi 0"); }
        public void KaiwaHe(string na) { if (na == "musubi") Kaeru(() => new Musubi()); else if (na == "hajime") Kaeru(() => new Hajimari()); else if (Kaiwa.HON.ContainsKey(na)) Kaeru(() => new Kaiwa(na)); else KaiwaOwari(na); } public void KaiwaOwari(string na) { int n = na == "hajime" ? 1 : int.Parse(na.Substring(3)) + 1; if (n > MEN) KaiwaHe("musubi"); else MenHe(n); }
        public void Hajimeru() { KaiwaHe("hajime"); } public void Tuduki() { if (susumi == 0) Hajimeru(); else KaiwaHe("ato" + Math.Min(susumi, MEN)); }
        public void MenHe(int no) { if (no < 1 || no > YORU) return; Men m = no == YORU ? Men.Yoru(0) : Men.ZEN[no - 1]; Kaeru(() => new Dai(m)); } public void Mou(Dai d, bool yuru) { Kaeru(() => new Dai(d.men.no == YORU ? Men.Yoru(0) : d.men, true, yuru)); }
        public void Dai() { Kaeru(() => new Daimei(0)); } public void MenErabi() { Kaeru(() => new Daimei(1)); } public void Tugi(Dai d) { KaiwaHe("ato" + d.men.no); } public int Make(int no) { return make[no]; }
        /// <summary>面がすんだ。返り：これまでで、いちばんの得点か</summary>
        public bool Kekka(Dai d, int h) { int n = d.men.no; bool sin = false; if (d.mihonAsobi) return false; if (n == YORU) { sin = d.m.ten > best && best > 0; best = Math.Max(best, d.m.ten); } else if (h > 0) { hosi[n] = Math.Max(hosi[n], h); susumi = Math.Max(susumi, n); make[n] = 0; } else make[n]++; Oboeru(); Siraseru(); return sin; }
        public void Musunda() { susumi = MEN; mita = 1; Oboeru(); Siraseru(); }
        // ---- 本体（REBELL の地図）から開かれている時 ----
        public int Hosisu { get { int s = 0; for (int n = 1; n <= MEN; n++) s += hosi[n]; return s; } }
        /// <summary>0 = D 〜 4 = S。星 30 のうち、27・22・17・12 が目安</summary>
        public int Hyouka() { int s = Hosisu; return s >= 27 ? 4 : s >= 22 ? 3 : s >= 17 ? 2 : s >= 12 ? 1 : 0; } void Siraseru() { if (mita > 0) pg.Yobu("kekka " + Hyouka() + " " + Hosisu + " " + best); }
        public void Chizu() { pg.Yobu("quit"); } public void Oeru() { if (oya) pg.Yobu("clear"); } public int Hosi(int n) { return hosi[n]; } public bool Aku(int n) { return zen || (n == YORU ? mita > 0 : n <= susumi + 1); }
        static int mihonNo; public void Mihon() { int n = mihonNo++ % 2 == 0 ? 4 : 8; Kaeru(() => { var d = new Dai(Men.ZEN[n - 1], true) { mihonAsobi = true }; d.Makaseru(2); return d; }); }

        // ---- 覚え書き ----
        public void Oboeru() { var s = "1|" + susumi + "|" + oto + "|" + mita + "|" + best; for (int i = 1; i <= MEN; i++) s += "|" + hosi[i]; pg.Kaku("yoru", s); }
        void Omoidasu() { try { var a = (pg.Yomu("yoru") ?? "").Split('|'); if (a.Length < 5 + MEN || a[0] != "1") return; susumi = Math.Max(0, Math.Min(MEN, int.Parse(a[1]))); oto = int.Parse(a[2]) & 3; mita = int.Parse(a[3]); best = Math.Max(0, int.Parse(a[4])); for (int i = 1; i <= MEN; i++) hosi[i] = Math.Max(0, Math.Min(3, int.Parse(a[4 + i]))); } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; Toki = T; if (te.osu || te.ugoku) yubi = te.yubi; else if (te.hidariOsu || te.migiOsu || te.sitaOsu || te.ueOsu || te.kettei) yubi = false; if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .5f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .5f; } if (makuT > 1.05f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .7f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = false; } if (te.oto) Oto(); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku(); E.dx = E.dy = 0;
            // 幕：白い波が、左から寄せて、引いていく
            if (makuT >= 0) { bool iri = makuT < .5f; float k = iri ? M.IO(M.C1(makuT / .42f)) : M.IO(M.C1((makuT - .55f) / .5f)); for (float y = 0; y < E.VH; y += 4) { float u = M.Sin(y * .035f + T * 2) * 16 + M.Sin(y * .11f - T * 3) * 5, x = M.Floor((E.VW + 70) * k - 35 + u); if (iri) { if (x <= 0) continue; E.Hako(0, y, x, 4, E.C(0x0a2048)); E.Hako(x - 26, y, 14, 4, E.C(0x1c5c94)); E.Hako(x - 12, y, 8, 4, E.C(0x5cc4e0)); E.Hako(x - 4, y, 5, 4, E.C(0xe8fcff)); } else { if (x >= E.VW) continue; E.Hako(x, y, E.VW - x, 4, E.C(0x0a2048)); E.Hako(x + 12, y, 14, 4, E.C(0x1c5c94)); E.Hako(x + 4, y, 8, 4, E.C(0x5cc4e0)); E.Hako(x - 1, y, 5, 4, E.C(0xe8fcff)); } } }
        }
    }

    /// <summary>題の画面と、面えらび</summary>
    public sealed class Daimei : Bamen
    {
        readonly Umi umi = new Umi(); readonly Tubu tb = new Tubu(); Erabu er; int dan; readonly int dan0; float danT, hima; public Daimei(int dan) { dan0 = dan; }
        public override void Hajime() { app.pg.Kyoku("daimei", 0); umi.iki = app.mita > 0 ? .25f : 0; umi.Kazu(app.mita > 0 ? 9 : app.susumi / 2); Narabi(dan0); }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); int n = app.susumi; bool mita = app.mita > 0; if (d == 0) { if (n > 0 && !mita) er.Add("tuduki", "つづきから").Add("hajime", "はじめから"); else er.Add("hajime", mita ? "はじめから" : "はじめる"); if (n > 0 || app.zen) er.Add("men", "面を えらぶ"); if (app.Aku(App.YORU)) er.Add("m11", "終わりのない 夜"); er.Add("oto", "音", () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (mita) er.ima = 1; return; }
            for (int i = 1; i <= App.MEN; i++) er.Add("m" + i, app.Aku(i) ? i + "　" + Men.ZEN[i - 1].na : i + "　？？？"); er.Add("modoru", "もどる"); if (mita || app.zen) er.Add("musubi", "結び"); er.ima = Math.Min(n, App.MEN - 1);
        }
        bool Futa { get { return E.VW >= 600; } }
        void Naraberu(out float x, out float y, out float w, out float hh)
        {
            bool f = Futa; w = Math.Min(f ? 600 : 384, E.VW - 12); hh = f ? 266 : 436; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f) + 2; for (int i = 0; i < App.MEN; i++) { var q = er.b[i]; q.w = f ? 220 : w - 96; q.h = 28; q.x = x + 20 + (f ? i / 5 * 286 : 0); q.y = y + 42 + (f ? i % 5 : i) * 34; } int m = er.b.Count - App.MEN; float bw = 130, s = m * bw + (m - 1) * 10; for (int i = 0; i < m; i++) { var q = er.b[App.MEN + i]; q.w = bw; q.h = 26; q.x = x + (w - s) * .5f + i * (bw + 10); q.y = y + hh - 40; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hima = te.osu || te.ugoku || te.ima || te.kettei || te.ueOsu || te.sitaOsu || te.hidariOsu || te.migiOsu || te.modoru || te.oto ? 0 : hima + dt; if (hima > 24 && dan == 0) { hima = -99; app.Mihon(); } bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); umi.Susumu(dt); tb.Susumu(dt);
            if (dan == 0) { if (tate) er.Tate(c, E.VH * .56f, 190, 32, 7); else if (er.b.Count > 3) er.Tate(c, 200, 176, 24, 5); else er.Tate(c, 208, 176, 28, 8); } else { float a, b, w, hh; Naraberu(out a, out b, out w, out hh); } if (t < .7f || danT < .15f) return; if (te.modoru && dan == 1) { Narabi(0); return; }
            if (dan == 1 && Futa && er.ima < App.MEN && (te.hidariOsu || te.migiOsu)) { er.ima = (er.ima + 5) % 10; te.hidariOsu = te.migiOsu = false; app.pg.Oto("erabu", er.ima, .7f, 0, 0); }
            var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "hajime") app.Hajimeru(); else if (r == "tuduki") app.Tuduki(); else if (r == "men") Narabi(1); else if (r == "musubi") app.KaiwaHe("musubi"); else if (r == "modoru") Narabi(0); else if (r == "oto") app.Oto(); else if (r == "oya") app.Chizu(); else { int n = int.Parse(r.Substring(1)); if (app.Aku(n)) app.MenHe(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        public override void Kaku()
        {
            bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f), sui = M.Floor(E.VH * (tate ? .44f : .50f)); umi.Kaku(sui); umi.Noru(E.bg, tate ? c : E.VW - 100, sui, false); tb.Kaku(); if (dan == 1) { MenKaku(); return; }
            var z = E.Get("daiji"); float sc = Math.Min(1, (E.VW - 6) / z.w), ly = tate ? M.Floor(E.VH * .14f) : 18, yu = M.Floor(M.Sin(t) * 1.6f + .5f); { float q = M.C1((t - .2f) / .5f); if (sc >= 1) E.D(E.fg, z, c, ly + yu - M.Floor((1 - M.Out(q)) * 20), E.C(0xffffff, q), 0, (int)(200 * (1 - q))); else E.X(E.fg, z, c, ly + yu, sc, sc, 0, E.C(0xffffff, q)); }
            float a = M.C1((t - .7f) * 3); E.Naka(12, c, ly - 13, "第三章　加計呂麻島　寄り道", E.C(0xc4f4ff, a), E.C(0x060a20, a)); er.Kaku(M.C1((t - .6f) * 4)); if (app.best > 0) E.Naka(12, c, tate ? E.VH * .56f - 20 : 177, "終わりのない 夜　最高 " + app.best, E.C(0xffe97c), E.C(0x060a20)); if (app.zen) E.Naka(12, c, E.VH - 13, "確かめ用（ぜんぶの面が ひらいています）", E.C(0xc4f4ff, .9f), E.C(0x060a20, .8f));
        }
        void MenKaku()
        {
            float x, y, w, hh; Naraberu(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .55f * M.C1(danT * 5))); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.Futo(x + 20, y + 12, "面を えらぶ", 0xffffff, 0xa4f4e4, 0x0c2450); er.Kaku(M.C1(danT * 5)); for (int n = 1; n <= App.MEN; n++) { var q = er.b[n - 1]; if (!app.Aku(n)) { E.Hako(q.x + 3, q.y + 3, q.w - 6, q.h - 6, E.C(0x05060f, .45f)); continue; } for (int j = 0; j < 3; j++) E.D(E.Get(j < app.Hosi(n) ? "hosis1" : "hosis0"), q.x + q.w + 13 + j * 16, q.y + 14); } string s = "★ " + app.Hosisu + "/30"; E.Moji(12, x + w - 20 - E.Haba(12, s), y + 17, s, E.C(0xffe97c), 9999, 0, E.C(0x05060f));
        }
    }
}

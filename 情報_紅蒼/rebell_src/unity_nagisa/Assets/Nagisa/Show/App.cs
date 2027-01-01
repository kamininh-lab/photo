// 全体の流れ：題 → 会話と 10 面 → 結び。画面の切りかえは、波の幕
using System;

namespace Nagisa
{
    public sealed class App
    {
        public const int MEN = 10;
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool sousa, yubi, zen, oya, sinki; public int sippai, oto = 2, susumi, asaHi; public float T; readonly int[] hosi = new int[MEN + 1], ten = new int[MEN + 1]; float w0, h0;
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei(0) { app = this }; ima.Hajime(); makuT = .5f; }

        // ---- 流れ ----
        /// <summary>n 面のあとの場面（0 = はじまり）</summary>
        static readonly string[] ATO = { "hajime", "ato1", "ato2", "ato3", "ato4", "ato5", "ato6", "ato7", "ato8", "ato9", "musubi" };
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .8f, 0, 0); }
        public void KaiwaHe(string na) { if (na == "musubi") Kaeru(() => new Musubi()); else Kaeru(() => new Kaiwa(na)); } public void KaiwaOwari(string na) { MenHe(Array.IndexOf(ATO, na) + 1); }
        public void Hajimeru() { KaiwaHe(ATO[0]); } public void Tuduki() { KaiwaHe(ATO[Math.Min(susumi, MEN)]); } public void MenHe(int no) { sippai = 0; Kaeru(() => new Dai(no > MEN ? Men.ASA : Men.ZEN[no - 1])); }
        public void Mou(Dai d, bool tasuke) { Kaeru(() => new Dai(d.men, tasuke, true)); } public void Dai() { Kaeru(() => new Daimei(0)); } public void MenErabi() { Kaeru(() => new Daimei(1)); } public void Tugi(Dai d) { KaiwaHe(ATO[d.men.no]); }
        public void Kekka(Dai d) { if (d.men.asa) { sinki = d.g.kame > asaHi; asaHi = Math.Max(asaHi, d.g.kame); Oboeru(); return; } int n = d.men.no; for (int i = 0; i < 3; i++) if (d.g.Hosi(i)) hosi[n] |= 1 << i; sinki = ten[n] > 0 && d.g.ten > ten[n]; ten[n] = Math.Max(ten[n], d.g.ten); susumi = Math.Max(susumi, n); Oboeru(); Siraseru(); }
        /// <summary>結びまで見た</summary>
        public void Musunda() { susumi = MEN; Oboeru(); Siraseru(); }
        // ---- 本体（REBELL の地図）から開かれている時 ----
        public int Hosisu { get { int s = 0; for (int n = 1; n <= MEN; n++) for (int j = 0; j < 3; j++) s += hosi[n] >> j & 1; return s; } }
        /// <summary>0 = D 〜 4 = S。星 30 のうち、26・20・14・10 が目安</summary>
        public int Hyouka() { int s = Hosisu; return s >= 26 ? 4 : s >= 20 ? 3 : s >= 14 ? 2 : s >= 10 ? 1 : 0; } void Siraseru() { if (susumi >= MEN) pg.Yobu("kekka " + Hyouka() + " " + Hosisu + " " + asaHi + " " + Zenten()); }
        public void Chizu() { pg.Yobu("quit"); } public void Oeru() { if (oya) pg.Yobu("clear"); } public int Hosi(int n) { return hosi[n]; } public int Zenten() { int a = 0; for (int n = 1; n <= MEN; n++) a += ten[n]; return a; } public bool Aku(int n) { return zen || n <= susumi + 1; }
        static int mihonNo; public void Mihon() { int n = mihonNo++ % 2 == 0 ? 3 : 7; Kaeru(() => new Dai(Men.ZEN[n - 1], false, true) { mihonAsobi = true }); }

        // ---- 覚え書き ----
        public void Oboeru() { var s = "1|" + susumi + "|" + oto + "|" + asaHi; for (int i = 1; i <= MEN; i++) s += "|" + hosi[i] + "," + ten[i]; pg.Kaku("kara", s); }
        void Omoidasu() { try { var a = (pg.Yomu("kara") ?? "").Split('|'); if (a.Length < 4 + MEN || a[0] != "1") return; susumi = Math.Min(MEN, int.Parse(a[1])); oto = int.Parse(a[2]) & 3; asaHi = int.Parse(a[3]); for (int i = 1; i <= MEN; i++) { var b = a[3 + i].Split(','); hosi[i] = int.Parse(b[0]); ten[i] = int.Parse(b[1]); } } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; if (te.osu || te.ugoku) yubi = te.yubi; else if (te.hidariOsu || te.migiOsu || te.sitaOsu || te.ueOsu) yubi = false; if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .5f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .5f; } if (makuT > 1.05f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .7f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = false; } if (te.oto) Oto(); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku();
            // 波の幕：下から寄せて画面をうめ、また下へ引いていく
            if (makuT >= 0) { float k = makuT < .5f ? M.IO(makuT / .42f) : 1 - M.IO((makuT - .56f) / .46f); if (k <= 0) return; float H = E.VH + 60; for (float x = 0; x < E.VW; x += 4) { for (int j = 0; j < 3; j++) { float y = M.Floor(E.VH + 30 - H * k * (1 - j * .0f) + j * 16 + M.Sin(x * .030f + j * 1.3f + T * 4) * 9 + M.Sin(x * .071f + j + T * 3) * 4); if (k >= 1) y = Math.Min(y, j * 8 - 20); E.Hako(x, y, 4, Math.Max(0, E.VH - y + 20), E.C(j == 0 ? 0x66b0d0 : j == 1 ? 0x24508a : 0x0a1434)); if (j == 0) E.Hako(x, y, 4, 3, E.C(0xe6fcfa)); } } }
        }
    }

    /// <summary>題の画面と、面えらび</summary>
    public sealed class Daimei : Bamen
    {
        readonly Hama hm = new Hama(); readonly Simai h = new Simai(true), l = new Simai(false); readonly Tubu tb = new Tubu(); Erabu er; int dan; readonly int dan0; float danT, hima, kaT = 1; bool awa; public Daimei(int dan) { dan0 = dan; }
        public override void Hajime() { app.pg.Kyoku("daimei", 0); hm.umi = .25f + .075f * app.susumi; h.Fudan("matu"); l.Fudan("matu"); l.flip = true; if (app.susumi >= App.MEN) hm.tou = 0; Narabi(dan0); }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); int n = app.susumi; if (d == 0) { if (n > 0 && n < App.MEN) er.Add("tuduki", "つづきから").Add("hajime", "はじめから"); else er.Add("hajime", n > 0 ? "はじめから" : "はじめる"); if (n > 0 || app.zen) er.Add("men", "面を えらぶ"); if (n >= App.MEN || app.zen) er.Add("asa", "朝まで"); er.Add("oto", "音", () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (n >= App.MEN) er.ima = 1; return; }
            for (int i = 1; i <= App.MEN; i++) er.Add("m" + i, app.Aku(i) ? i + "　" + Men.ZEN[i - 1].na : i + "　？？？"); er.Add("modoru", "もどる"); if (n >= App.MEN || app.zen) er.Add("musubi", "結びを 見る"); er.ima = Math.Min(n, App.MEN - 1);
        }
        void Naraberu(out float x, out float y, out float w, out float hh)
        {
            bool tate = E.VW <= E.VH; w = tate ? Math.Min(348, E.VW - 8) : 616; hh = tate ? 388 : 262; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f) + 2; er.gyo = tate ? 0 : 5; for (int i = 0; i < App.MEN; i++) { var q = er.b[i]; q.w = tate ? 250 : 226; q.h = 25; q.x = x + 26 + (tate ? 0 : i / 5 * 292); q.y = y + 40 + (tate ? i : i % 5) * 30; }
            int m = er.b.Count - App.MEN; float bw = 130, s = m * bw + (m - 1) * 10; for (int i = 0; i < m; i++) { var q = er.b[App.MEN + i]; q.w = bw; q.h = 26; q.x = x + (w - s) * .5f + i * (bw + 10); q.y = y + hh - 38; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hima = te.osu || te.ugoku || te.ima || te.kettei || te.ueOsu || te.sitaOsu || te.hidariOsu || te.migiOsu || te.modoru || te.oto ? 0 : hima + dt; if (hima > 20 && dan == 0) { hima = -99; app.Mihon(); } bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); hm.Susumu(dt); tb.Susumu(dt); h.y = l.y = E.VH - (tate ? 26 : 18); h.x = tate ? c + 50 : c + 196; l.x = h.x + 62; h.Susumu(dt); l.Susumu(dt);
            if ((kaT -= dt) < 0) { kaT = M.R(3.5f, 7); hm.Umareru(h.x + 31, h.y - 50, h.x - 60, h.y + 4); for (int i = 0; i < 2; i++) hm.Aruku(h.x - 20 + i * 26, h.y + 6 + i * 4, .7f + i * .4f); tb.Wa(h.x + 31, h.y - 46, E.SIRO); tb.Kara(h.x + 31, h.y - 48, 7); h.Do("te", 1.4f); l.Do("te", 1.4f); }
            if (M.R() < dt * .35f) tb.Hana(M.R(E.VW * .4f, E.VW), -4); if (dan == 0) er.Tate(tate ? c : c - 70, tate ? E.VH * .5f + 10 : E.VH * .5f + (er.b.Count > 4 ? -4 : er.b.Count > 3 ? 10 : 22), 176, 26, 6); else { float a, b, w, hh; Naraberu(out a, out b, out w, out hh); } if (t < .7f || danT < .15f) return; if (te.modoru && dan == 1) { Narabi(0); return; }
            var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "hajime") app.Hajimeru(); else if (r == "tuduki") app.Tuduki(); else if (r == "men") Narabi(1); else if (r == "asa") app.MenHe(11); else if (r == "modoru") Narabi(0); else if (r == "oto") app.Oto(); else if (r == "oya") app.Chizu(); else if (r == "musubi") app.KaiwaHe("musubi"); else { int n = int.Parse(r.Substring(1)); if (app.Aku(n)) app.MenHe(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        public override void Kaku()
        {
            bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); hm.Kaku(); hm.KoKaku(false); l.Kaku(); h.Kaku(); hm.KoKaku(); tb.Kaku(); hm.Mae(); if (dan == 1) { MenKaku(); return; }
            // 題字：上半分と下半分が、左右から来て、ぴたりと合わさる
            var s = E.Get("daiji"); bool ni = E.VW < 384; float ly = tate ? E.VH * (ni ? .12f : .18f) : 42, k = M.C1((t - .2f) / .55f), q = (1 - M.Out(k)) * 420, yu = k >= 1 ? M.Floor(M.Sin(t) * 1.6f + .5f) : 0; if (k >= 1 && !awa) { awa = true; app.pg.Oto("toji", 3, .9f, 0, 0); for (int i = 0; i < 26; i++) tb.Kirari(c + M.R(-150, 150), ly + 52 + (ni && i % 2 == 0 ? 92 : 0), E.C(0xffffff), 3, 50); } if (k > 0) for (int i = 0; i < (ni ? 2 : 1); i++) { float sx = i * 121, sw = ni ? i == 0 ? 121 : s.w - 121 : s.w, x0 = M.Floor(c - sw * .5f) + (ni ? i == 0 ? -52 : 34 : 0), y = ly + i * 92 + yu; E.Cut(E.fg, s, sx, 0, sw, 52, x0 - q, y); E.Cut(E.fg, s, sx, 52, sw, s.h - 52, x0 + q, y + 52); } if (t > .75f && t < 1.05f) E.Hako(0, 0, E.VW, E.VH, E.C(0xffffff, (1.05f - t) * .9f)); float a = M.C1((t - .8f) * 3); E.Naka(12, c, ly - 16, "第四章　与論　寄り道", E.C(0xd4e8ff, a), E.C(0x05060f, a)); er.Kaku(M.C1((t - .7f) * 4)); if (app.zen) E.Naka(12, c, E.VH - 15, "確かめ用（ぜんぶの面が ひらいています）", E.C(0xb8d4e0, .9f), E.C(0x05060f, .8f));
        }
        void MenKaku()
        {
            float x, y, w, hh; Naraberu(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .5f * M.C1(danT * 5))); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.Futo(x + 20, y + 12, "面を えらぶ", 0xffffff, 0xffe97c, 0x0c1a44); er.Kaku(M.C1(danT * 5)); for (int n = 1; n <= App.MEN; n++) { var q = er.b[n - 1]; if (!app.Aku(n)) { E.Hako(q.x + 3, q.y + 3, q.w - 6, q.h - 6, E.C(0x05060f, .45f)); continue; } for (int j = 0; j < 3; j++) { bool on = (app.Hosi(n) >> j & 1) != 0; E.D(E.Get(on ? "hosis1" : "hosis0"), q.x + q.w + 11 + j * 14, q.y + 13); } } string s = "★ " + app.Hosisu + "/30"; E.Moji(12, x + w - 20 - E.Haba(12, s), y + 17, s, E.C(0xffe97c), 9999, 0, E.C(0x05060f));
        }
    }
}

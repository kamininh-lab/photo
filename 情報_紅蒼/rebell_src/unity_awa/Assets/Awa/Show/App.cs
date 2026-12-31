// 全体の流れ：題 → 会話と 12 面 → 結び。画面の切りかえは、経糸の幕
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed class App
    {
        public const int MEN = 12;
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool yure, sousa, yubi, yofuke, zen, oya; public int meMita, sippai, oto = 2, susumi; public float T; readonly int[] hosi = new int[MEN + 1], ten = new int[MEN + 1]; readonly bool[] kai = new bool[MEN + 1], yo = new bool[MEN + 1]; float w0, h0;
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei { app = this }; ima.Hajime(); makuT = .5f; }
        public static Men Hiku(int no) { return Men.ZEN[no - 1]; }

        // ---- 流れ ----
        /// <summary>n 面のあとの場面（0 = はじまり）と、場面のつぎの場面</summary>
        static readonly string[] ATO = { "hajime", "ato1", "ato2", "ato3", "ato4", "ato5", "hanbun", "ato7", "ato8", "ato9", "ato10", "kikai", "kaesu" };
        static string Tugi(string na) { return na == "ato3" ? "mori" : na == "hanbun" ? "kawa" : na == "ato9" ? "fune" : na == "kaesu" ? "asa" : null; }
        static int MenNo(string na) { switch (na) { case "mori": return 4; case "kawa": return 7; case "fune": return 10; } return Array.IndexOf(ATO, na) + 1; }
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .8f, 0, 0); }
        public void KaiwaHe(string na) { if (na == "kaesu") Kaeru(() => new Kaesu()); else if (na == "asa") Kaeru(() => new Asa()); else Kaeru(() => new Kaiwa(na)); }
        public void KaiwaOwari(string na) { var t = Tugi(na); if (t != null) KaiwaHe(t); else MenHe(MenNo(na)); }
        public void Hajimeru() { sippai = 0; yofuke = false; KaiwaHe(ATO[0]); }
        public void Tuduki() { sippai = 0; yofuke = false; KaiwaHe(ATO[Math.Min(susumi, MEN)]); }
        public void MenHe(int no) { sippai = 0; Kaeru(() => new Dai(Hiku(no), false, yofuke)); }
        public void Mou(Dai d, bool tasuke, bool tugikara = false) { Kaeru(() => new Dai(d.men, tasuke, d.yofuke, tugikara, true)); }
        public void Dai() { Kaeru(() => new Daimei()); }
        public void Tugi(Dai d) { sippai = 0; int n = d.men.no; if (!d.yofuke) KaiwaHe(ATO[n]); else if (n < MEN) MenHe(n + 1); else Dai(); }
        public void Kekka(Dai d) { int n = d.men.no, b = 0; for (int i = 0; i < 3; i++) if (d.g.Hosi(i)) b |= 1 << i; hosi[n] |= b; sinki = d.g.ten > ten[n]; ten[n] = Math.Max(ten[n], d.g.ten); kai[n] |= d.g.suiji; yo[n] |= d.yofuke; susumi = Math.Max(susumi, n); Oboeru(); Siraseru(); }
        /// <summary>結びまで見た</summary>
        public void Musunda() { susumi = MEN; Oboeru(); Siraseru(); }
        // ---- 本体（REBELL の地図）から開かれている時。oya = 本体の中にいる ----
        /// <summary>全体の評価。0 = D 〜 4 = S。星 36 のうち、30・22・14・8 が目安</summary>
        public int Hyouka() { int s = 0; for (int n = 1; n <= MEN; n++) for (int j = 0; j < 3; j++) s += hosi[n] >> j & 1; return s >= 30 ? 4 : s >= 22 ? 3 : s >= 14 ? 2 : s >= 8 ? 1 : 0; }
        /// <summary>12 面まで すんだら、評価と集めた数を本体へ知らせる（あとで星がふえた時も）</summary>
        void Siraseru() { if (susumi < MEN) return; int s = 0, k = 0, y = 0; for (int n = 1; n <= MEN; n++) { for (int j = 0; j < 3; j++) s += hosi[n] >> j & 1; if (kai[n]) k++; if (yo[n]) y++; } pg.Yobu("kekka " + Hyouka() + " " + s + " " + k + " " + y + " " + Zenten()); }
        public void Chizu() { pg.Yobu("quit"); } public void Oeru() { if (oya) pg.Yobu("clear"); Dai(); }
        public int Hosi(int n) { return hosi[n]; } public bool Kai(int n) { return kai[n]; } public bool Yo(int n) { return yo[n]; } public int Ten(int n) { return ten[n]; } public int Zenten() { int a = 0; for (int n = 1; n <= MEN; n++) a += ten[n]; return a; } public bool sinki;        // sinki = いまの結果が、これまででいちばん
        /// <summary>その面を選べるか。zen = 確かめ用に、ぜんぶ開いている</summary>
        public bool Aku(int n) { return zen || n <= susumi + 1; }
        /// <summary>貝が 12 そろうと、玉の少ない「夜ふけ」がひらく</summary>
        public bool YoAku { get { if (zen) return true; for (int n = 1; n <= MEN; n++) if (!kai[n]) return false; return true; } }
        static int mihonNo; public void Mihon() { int n = mihonNo++ % 2 == 0 ? 3 : 1; yofuke = false; Kaeru(() => new Dai(Hiku(n), false) { mihonAsobi = true }); }

        // ---- 覚え書き（ならびは、うしろに足すだけ。前の版の覚え書きも読める） ----
        public void Oboeru() { var s = "1|" + susumi + "|" + (yure ? 1 : 0) + "|" + (sousa ? 1 : 0) + "|" + oto; for (int i = 1; i <= MEN; i++) s += "|" + hosi[i] + "," + ten[i] + "," + (kai[i] ? 1 : 0); int y = 0; for (int i = 1; i <= MEN; i++) if (yo[i]) y |= 1 << i; pg.Kaku("awa", s + "|" + y); }
        void Omoidasu() { try { var a = (pg.Yomu("awa") ?? "").Split('|'); if (a.Length < 5 + MEN || a[0] != "1") return; susumi = int.Parse(a[1]); yure = a[2] == "1"; sousa = a[3] == "1"; oto = int.Parse(a[4]); for (int i = 1; i <= MEN; i++) { var b = a[4 + i].Split(','); hosi[i] = int.Parse(b[0]); ten[i] = int.Parse(b[1]); kai[i] = b[2] == "1"; } if (a.Length > 5 + MEN) { int y = int.Parse(a[5 + MEN]); for (int i = 1; i <= MEN; i++) yo[i] = (y >> i & 1) != 0; } } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; if (te.osu || te.ugoku) yubi = te.yubi; if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .46f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .46f; } if (makuT > 1.0f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .62f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = false; } if (te.oto) Oto(); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku(); E.dx = E.dy = 0;
            // 経糸の幕：上と下から、たがいちがいに糸がおりてくる
            if (makuT >= 0) { int n = (int)(E.VW / 8) + 1; for (int i = 0; i < n; i++) { float o = (i * 37 % 11) / 11f * .16f, k = makuT < .46f ? M.C1((makuT - o) / .28f) : 1 - M.C1((makuT - .48f - o) / .30f); k = M.IO(k); if (k <= 0) continue; float h = E.VH * k; bool ue = (i & 1) == 0; float y = ue ? 0 : E.VH - h; E.Hako(i * 8, y, 8, h, E.C((i % 6) < 3 ? 0x10123a : 0x0c0e2c)); E.Hako(i * 8 + 1, y, 2, h, E.C(i % 6 == 0 ? 0xc22443 : i % 3 == 0 ? 0x2a62cf : 0x2a2d6c)); E.Hako(i * 8 + 1, ue ? h - 3 : y, 2, 3, E.C(0xffe27a)); } }
        }
    }

    /// <summary>題の画面と、面えらび</summary>
    public sealed class Daimei : Bamen
    {
        readonly Basho bs = new Basho("niwa"); readonly Hono h = new Hono(); readonly Tubu tb = new Tubu(); Erabu er; int dan; float danT; Sp[] tama; struct Aw { public float x, y, v, p, r; public int iro; } readonly Aw[] aw = new Aw[13]; float hima;
        public override void Hajime() { app.pg.Kyoku("daimei", 1); tama = new Sp[6]; for (int i = 1; i <= 5; i++) tama[i] = E.Get("tama" + (i - 1)); for (int i = 0; i < aw.Length; i++) aw[i] = new Aw { x = M.R(0, E.VW), y = M.R(0, E.VH), v = M.R(7, 17), p = M.R() * 9, iro = 1 + i % 5 }; h.Fudan("matu"); h.kaban = true; Narabi(app.yofuke ? 1 : 0); }
        public override void Kawaru(float w0, float h0) { for (int i = 0; i < aw.Length; i++) { aw[i].x *= E.VW / w0; aw[i].y *= E.VH / h0; } }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); if (d == 0) { int n = app.susumi; if (n > 0 && n < App.MEN) er.Add("tuduki", "つづきから", true).Add("hajime", "はじめから"); else er.Add("hajime", n > 0 ? "はじめから" : "はじめる", true); if (n > 0 || app.zen) er.Add("men", "面を えらぶ"); er.Add("oto", "音", false, () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (n >= App.MEN) er.ima = 1; return; }
            for (int n = 1; n <= App.MEN; n++) er.Add("m" + n, app.Aku(n) ? n + "面　" + App.Hiku(n).na : n + "面　？？？"); er.Add("modoru", "もどる"); if (app.YoAku) er.Add("yofuke", "夜ふけ", false, () => app.yofuke ? "あり" : "なし"); if (app.susumi >= App.MEN || app.zen) er.Add("musubi", "結びを 見る"); er.ima = Math.Min(app.susumi, App.MEN - 1);
        }
        // 面えらびの置き場所。横の画面は 6 つずつ 2 列、縦の画面は 12 をひと列
        void Naraberu(out float x, out float y, out float w, out float hh)
        {
            bool tate = E.VW <= E.VH; w = tate ? Math.Min(348, E.VW - 8) : 616; hh = tate ? 444 : 290; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f) + 4; er.gyo = tate ? 0 : 6; for (int i = 0; i < App.MEN; i++) { var q = er.b[i]; q.w = 204; q.h = 25; q.x = x + 16 + (tate ? 0 : i / 6 * 298); q.y = y + 38 + (tate ? i : i % 6) * (tate ? 29 : 31); }
            int m = er.b.Count - App.MEN; float bw = tate ? 104 : 150, s = m * bw + (m - 1) * 8; for (int i = 0; i < m; i++) { var q = er.b[App.MEN + i]; q.w = bw; q.h = 26; q.x = x + (w - s) * .5f + i * (bw + 8); q.y = y + hh - 38; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hima = te.osu || te.ugoku || te.ima || te.kettei || te.ueOsu || te.sitaOsu || te.hidariOsu || te.migiOsu || te.modoru || te.oto ? 0 : hima + dt; if (hima > 18 && dan == 0) { hima = -99; app.Mihon(); } bs.Susumu(dt); h.Susumu(dt); tb.Susumu(dt); bool tate = E.VW <= E.VH; float c = E.VW * .5f; h.x = tate ? 60 : c - 196; h.y = E.VH - (tate ? 18 : 16 + (E.VH - 360) * .5f);
            for (int i = 0; i < aw.Length; i++) { aw[i].y -= aw[i].v * dt; aw[i].x += M.Sin(t * .7f + aw[i].p) * 7 * dt; if (aw[i].y < -20) { aw[i].y = E.VH + 20; aw[i].x = M.R(0, E.VW); } if (te.osu && dan == 0) { float ex = aw[i].x - te.x, ey = aw[i].y - te.y; if (ex * ex + ey * ey < 260 && !Atta(te)) { tb.Hajike(aw[i].x, aw[i].y, aw[i].iro); app.pg.Oto("hodoke", i % 8, .8f, 0, 0); aw[i].y = E.VH + 30; aw[i].x = M.R(0, E.VW); h.Do("yorokobi", 1); te.osu = false; } } }
            if (M.R() < dt * .5f) tb.Ha(M.R(40, E.VW), -6); if (dan == 0) er.Tate(c, tate ? E.VH * .5f + 46 : E.VH * .5f + (er.b.Count > 4 ? 8 : er.b.Count > 3 ? 14 : 22), 168, 26, 6); else { float a, b, w, hh; Naraberu(out a, out b, out w, out hh); } if (t < .5f || danT < .15f) return; if (te.modoru && dan == 1) { app.yofuke = false; Narabi(0); return; }
            var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "hajime") app.Hajimeru(); else if (r == "tuduki") app.Tuduki(); else if (r == "men") Narabi(1); else if (r == "modoru") { app.yofuke = false; Narabi(0); } else if (r == "oto") app.Oto(); else if (r == "oya") app.Chizu(); else if (r == "yofuke") app.yofuke = !app.yofuke; else if (r == "musubi") { app.yofuke = false; app.KaiwaHe("kaesu"); } else { int n = int.Parse(r.Substring(1)); if (app.Aku(n)) app.MenHe(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        bool Atta(Te te) { foreach (var q in er.b) if (te.x >= q.x && te.x < q.x + q.w && te.y >= q.y && te.y < q.y + q.h) return true; return false; }
        public override void Kaku()
        {
            bool tate = E.VW <= E.VH; float c = M.Floor(E.VW * .5f); bs.Kaku(); bs.Mae(); foreach (var a in aw) { float q = M.Sin(t * 1.6f + a.p) * 2; Tubu.Akari(E.hikari, a.x, a.y, 50, E.C(Iro5.NAKA[a.iro], .45f)); Tubu.Akari(E.fg, a.x, a.y, 24, E.C(Iro5.NAKA[a.iro], .2f)); E.D(tama[a.iro], a.x + q, a.y); }
            h.Kaku(); if (dan == 1) { tb.Kaku(); MenKaku(); return; } float ly = tate ? 92 : E.VH * .5f - 142; float k = M.C1((t - .15f) / .6f); if (k > 0) { float z = M.Lerp(1.7f, 1, M.Back(k, 1.3f)), al = M.C1(k * 3); if (z == 1) E.D(E.Get("daiji"), c, ly + M.Floor(M.Sin(t * 1.1f) * 2 + .5f), E.SIRO, 0, t < 1.1f && t > .7f ? (int)((1.1f - t) * 500) : 0); else E.X(E.Get("daiji"), c, ly, z, z, 0, E.C(0xffffff, al), 0, (int)(200 * (1 - k))); }
            if (k >= 1 && M.R() < .06f) tb.Kirari(c + M.R(-160, 160), ly + M.R(14, 90), E.C(0xfff3b0), 0, 0); E.Naka(12, c, ly - 12, "第三章　奄美　寄り道", E.C(0xe9dcff, M.C1((t - .6f) * 3)), E.C(0x0a0614, M.C1((t - .6f) * 3))); tb.Kaku(); er.Kaku(M.C1((t - .5f) * 4)); if (app.zen) E.Naka(12, c, E.VH - 17, "確かめ用（ぜんぶの面が ひらいています）", E.C(0xb8b4e0, .9f), E.C(0x0a0614, .8f));
            // ゲームセンターの台のように、これまでの最高を上に出す
            int hi = app.Zenten(); if (hi > 0) { float hx = tate ? c - 58 : 12, hy = 9; E.Moji(12, hx, hy, "ハイスコア", E.C(0xff8f6a), 9999, 0, E.C(0x0a0614)); E.Kazu("dS", hx + 65, hy - 3, hi.ToString("000000"), 0, E.SIRO); }
        }
        void MenKaku()
        {
            float x, y, w, hh; Naraberu(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x05040f, .5f * M.C1(danT * 5))); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); bool yf = app.yofuke, tate = E.VW <= E.VH; string dai = yf ? "夜ふけの 面を えらぶ" : "面を えらぶ"; float dx = tate ? x + 18 + (yf ? 14 : 0) : M.Floor(x + w * .5f - E.Haba(16, dai) * .5f); E.Futo(dx, y + 12, dai, 0xffffff, yf ? 0xb09aff : 0xffc25a, 0x3a0f2e); if (yf) E.D(E.Get("tsukis1"), dx - 9, y + 21); int hs = 0, kai = 0; er.Kaku(M.C1(danT * 5));
            for (int n = 1; n <= App.MEN; n++) { var q = er.b[n - 1]; float X = q.x + q.w, Y = q.y + 13; if (!app.Aku(n)) { E.Hako(q.x + 3, q.y + 3, q.w - 6, q.h - 6, E.C(0x05040f, .45f)); continue; } for (int j = 0; j < 3; j++) { bool on = (app.Hosi(n) >> j & 1) != 0; if (on) hs++; E.D(E.Get(on ? "hosis1" : "hosis0"), X + 12 + j * 14, Y, E.SIRO, 0, on ? 0 : 42); } if (app.Kai(n)) kai++; E.D(E.Get(app.Kai(n) ? "suijis1" : "suijis0"), X + 57, Y, E.SIRO, 0, app.Kai(n) ? 0 : 34); if (app.YoAku) E.D(E.Get(app.Yo(n) ? "tsukis1" : "tsukis0"), X + 74, Y); }
            string s = "★ " + hs + "/36　貝 " + kai + "/12"; E.Moji(12, x + w - 16 - E.Haba(12, s), y + 17, s, E.C(0xffe27a), 9999, 0, E.C(0x0a0614));
        }
    }
}

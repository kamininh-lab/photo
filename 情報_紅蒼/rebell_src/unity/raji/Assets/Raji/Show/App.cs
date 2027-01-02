// 全体の流れ：題 → はじまり → 10 面と、その間の会話 → 結び。画面の切りかえは、作業場のシャッター
using System;

namespace Raji
{
    public sealed class App
    {
        public const int MEN = 10; public static readonly string[] BUHIN = { "フレーム", "うしろの タイヤ", "まえの タイヤ", "モーター", "白い 外板", "シート", "ハンドル", "ライト", "ターボの つつ", "ひみつの ねじ" };
        public readonly IPage pg; public Bamen ima; float makuT = -1; Func<Bamen> tukuru; public bool yubi, zen, oya; public int oto = 2, susumi, mita; public float T; readonly int[] hosi = new int[MEN + 1], make = new int[MEN + 1]; float w0, h0; bool toosi, hatu; public bool sousa { get { return false; } }
        public App(IPage pg) { this.pg = pg; zen = pg.Yomu("zen") == "1"; oya = pg.Yomu("oya") == "1"; Omoidasu(); pg.Yobu("oto" + oto); ima = new Daimei(0) { app = this }; ima.Hajime(); makuT = .5f; }

        // ---- 流れ ----
        void Kaeru(Func<Bamen> f) { if (tukuru != null) return; tukuru = f; makuT = 0; pg.Oto("maku", 0, .7f, 0, 0); pg.Yobu("yasumi 0"); }
        public void KaiwaHe(string na) { if (na == "musubi") Kaeru(() => new Musubi()); else if (Hanasi.HON.ContainsKey(na)) Kaeru(() => new Kaiwa(na)); } public void KaiwaOwari(string na) { int n = na == "hajime" ? 1 : int.Parse(na.Substring(3)) + 1; if (n > MEN) KaiwaHe("musubi"); else MenHe(n); }
        public void Hajimeru() { toosi = true; KaiwaHe("hajime"); } public void Tuduki() { toosi = true; if (susumi == 0) Hajimeru(); else KaiwaHe("ato" + Math.Min(susumi, MEN)); }
        public void Eranda(int no) { toosi = false; MenHe(no); } public void MenHe(int no) { if (no < 1 || no > MEN) return; Kaeru(() => new Dai(Men.ZEN[no - 1])); } public void Mou(Dai d) { Kaeru(() => new Dai(d.men, true)); }
        public void Tehon(int no) { Kaeru(() => { var d = new Dai(Men.ZEN[no - 1], true); d.Makaseru(); return d; }); }
        public void Daimei() { Kaeru(() => new Daimei(0)); } public void MenErabi() { Kaeru(() => new Daimei(1)); }
        /// <summary>つぎへ。通しで遊んでいる時と、はじめて とどけた時は、作業場の会話を はさむ</summary>
        public void Tugi(Dai d) { int n = d.men.no; if (toosi || hatu) KaiwaHe("ato" + n); else if (n < MEN) MenHe(n + 1); else MenErabi(); } public int Make(int no) { return make[no]; }
        /// <summary>面がすんだ。h = 星の しるし（1・2・4 を足した物）。返り：新しい星が ついたか</summary>
        public bool Kekka(Dai d, int h) { int n = d.men.no; bool sin = false; hatu = false; if (h > 0) { sin = (h & ~hosi[n]) != 0; hosi[n] |= h; hatu = susumi < n; susumi = Math.Max(susumi, n); make[n] = 0; } else make[n]++; Oboeru(); Siraseru(); return sin; }
        public void Musunda() { susumi = MEN; mita = 1; Oboeru(); Siraseru(); }
        // ---- 本体（REBELL の地図）から開かれている時 ----
        public int Hosisu { get { int s = 0; for (int n = 1; n <= MEN; n++) for (int i = 0; i < 3; i++) s += hosi[n] >> i & 1; return s; } }
        /// <summary>0 = D 〜 4 = S。星 30 のうち、27・22・17・12 が目安</summary>
        public int Hyouka() { int s = Hosisu; return s >= 27 ? 4 : s >= 22 ? 3 : s >= 17 ? 2 : s >= 12 ? 1 : 0; } void Siraseru() { if (mita > 0) pg.Yobu("kekka " + Hyouka() + " " + Hosisu + " 0"); }
        public void Chizu() { pg.Yobu("quit"); } public void Oeru() { if (oya) pg.Yobu("clear"); else Daimei(); } public int Hosi(int n) { return hosi[n]; } public bool Aku(int n) { return zen || n <= susumi + 1; }
        static int mihonNo; public void Mihon() { int n = new[] { 1, 6, 8 }[mihonNo++ % 3]; Kaeru(() => { var d = new Dai(Men.ZEN[n - 1], true) { mihonAsobi = true }; d.Makaseru(); return d; }); }

        // ---- 覚え書き ----
        public void Oboeru() { var s = "1|" + susumi + "|" + oto + "|" + mita + "|0"; for (int i = 1; i <= MEN; i++) s += "|" + hosi[i]; pg.Kaku("asa", s); }
        void Omoidasu() { try { var a = (pg.Yomu("asa") ?? "").Split('|'); if (a.Length < 5 + MEN || a[0] != "1") return; susumi = Math.Max(0, Math.Min(MEN, int.Parse(a[1]))); oto = int.Parse(a[2]) & 3; mita = int.Parse(a[3]); for (int i = 1; i <= MEN; i++) hosi[i] = int.Parse(a[4 + i]) & 7; } catch (Exception) { } }
        public void Oto() { oto = (oto + 3) % 4; pg.Yobu("oto" + oto); Oboeru(); } public string Otoji() { return oto == 0 ? "なし" : oto == 1 ? "小" : oto == 2 ? "中" : "大"; }

        // ---- 1 こま ----
        public void Susumu(float dt, Te te)
        {
            if (w0 != E.VW || h0 != E.VH) { if (w0 > 0) ima.Kawaru(w0, h0); w0 = E.VW; h0 = E.VH; }
            dt = Math.Min(dt, .05f); T += dt; if (te.osu || te.ugoku) yubi = te.yubi; else if (te.hidariOsu || te.migiOsu || te.sitaOsu || te.ueOsu || te.kettei || te.tome || te.suuji > 0) yubi = false; if (!(ima is Dai)) { te.kettei |= te.tome; te.modoru |= te.modosu; }
            if (makuT >= 0) { makuT += dt; if (tukuru != null && makuT >= .5f) { var f = tukuru; tukuru = null; ima = f(); ima.app = this; ima.Hajime(); makuT = .5f; } if (makuT > 1.05f) makuT = -1; } if (tukuru != null) te = new Te { x = -99, y = -99 }; else if (makuT >= 0 && makuT < .7f) { te.osu = te.hanasu = te.kettei = te.yasumi = te.modoru = te.tome = te.modosu = te.fue = te.hayai = false; te.suuji = 0; } if (te.oto) Oto(); ima.Susumu(dt, ref te);
        }
        public void Kaku()
        {
            E.bg.Clear(); E.hikari.Clear(); E.fg.Clear(); E.dx = E.dy = 0; ima.Kaku(); E.dx = E.dy = 0;
            // 幕：シャッターが おりて、あがる
            if (makuT >= 0) { bool iri = makuT < .5f; float k = iri ? M.IO(M.C1(makuT / .40f)) : 1 - M.IO(M.C1((makuT - .55f) / .48f)), b = M.Floor((E.VH + 14) * k), g = iri && makuT > .40f ? M.Floor(M.Sin((makuT - .40f) * 60) * 2) : 0; if (b > 0) { b += g; for (float y = b - 14; y > -18; y -= 18) { E.Hako(0, y - 18, E.VW, 18, E.C(0x5c6c94)); E.Hako(0, y - 18, E.VW, 2, E.C(0x94a8cc)); E.Hako(0, y - 16, E.VW, 3, E.C(0x7486ac)); E.Hako(0, y - 4, E.VW, 3, E.C(0x485478)); E.Hako(0, y - 1, E.VW, 1, E.C(0x1c2440)); } E.Hako(0, b - 14, E.VW, 12, E.C(0x343c5c)); E.Hako(0, b - 14, E.VW, 2, E.C(0x7486ac)); E.Hako(0, b - 2, E.VW, 2, E.C(0x0a0c1e)); E.Hako(E.VW * .5f - 26, b - 11, 52, 5, E.C(0xffce48)); E.Hako(E.VW * .5f - 26, b - 7, 52, 1, E.C(0xb07818)); } }
        }
    }

    /// <summary>題の画面と、面えらび。うしろは、朝の作業場を走りまわる 十二台</summary>
    public sealed class Daimei : Bamen
    {
        readonly Tubu tb = new Tubu(); Erabu er; int dan; readonly int dan0; float danT, hima; public Daimei(int dan) { dan0 = dan; } struct R_ { public float x, v, y, h; public int d, n; } readonly R_[] r = new R_[12];
        public override void Hajime() { app.pg.Kyoku("daimei", 0); Sagyouba.age = 0; for (int i = 0; i < 12; i++) r[i] = new R_ { n = i + 1, x = M.R(20, E.VW - 20), d = M.R() < .5f ? -1 : 1, v = i == 11 ? 26 : M.R(36, 60), y = i * 7 % 12, h = -1 }; Narabi(dan0); }
        void Narabi(int d)
        {
            dan = d; danT = 0; er = new Erabu(); int n = app.susumi; bool mita = app.mita > 0; if (d == 0) { if (n > 0 && !mita) er.Add("tuduki", "つづきから").Add("hajime", "はじめから"); else er.Add("hajime", mita ? "はじめから" : "はじめる"); if (n > 0 || app.zen) er.Add("men", "面を えらぶ"); er.Add("oto", "音", () => app.Otoji()); if (app.oya) er.Add("oya", "マップへ もどる"); if (mita) er.ima = 1; return; }
            for (int i = 1; i <= App.MEN; i++) er.Add("m" + i, app.Aku(i) ? i + "　" + Men.ZEN[i - 1].na : i + "　？？？"); er.Add("modoru", "もどる"); if (mita || app.zen) er.Add("musubi", "結び"); er.ima = Math.Min(n, App.MEN - 1);
        }
        bool Futa { get { return E.VW >= 600; } }
        void Naraberu(out float x, out float y, out float w, out float hh)
        {
            bool f = Futa; w = Math.Min(f ? 600 : 384, E.VW - 12); hh = f ? 266 : 436; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - hh) * .5f) + 2; for (int i = 0; i < App.MEN; i++) { var q = er.b[i]; q.w = f ? 220 : w - 96; q.h = 28; q.x = x + 20 + (f ? i / 5 * 286 : 0); q.y = y + 42 + (f ? i % 5 : i) * 34; } int m = er.b.Count - App.MEN; float bw = 130, s = m * bw + (m - 1) * 10; for (int i = 0; i < m; i++) { var q = er.b[App.MEN + i]; q.w = bw; q.h = 26; q.x = x + (w - s) * .5f + i * (bw + 10); q.y = y + hh - 40; }
        }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; hima = te.osu || te.ugoku || te.ima || te.kettei || te.ueOsu || te.sitaOsu || te.hidariOsu || te.migiOsu || te.modoru || te.oto ? 0 : hima + dt; if (hima > 24 && dan == 0) { hima = -99; app.Mihon(); } bool tate = E.VW < 600; float c = M.Floor(E.VW * .5f); tb.Susumu(dt);
            for (int i = 0; i < 12; i++) { r[i].x += r[i].d * r[i].v * dt; if (r[i].x < 14 && r[i].d < 0 || r[i].x > E.VW - 14 && r[i].d > 0) { r[i].d = -r[i].d; tb.Kemuri(r[i].x, YukaY(r[i].y) - 3); } if (r[i].h >= 0) { r[i].h += dt; if (r[i].h > .4f) r[i].h = -1; } else if (M.R() < dt * .05f) { r[i].h = 0; r[i].d = -r[i].d; } if (te.osu && dan == 0 && M.Abs(te.x - r[i].x) < 14 && M.Abs(te.y - YukaY(r[i].y) + 7) < 12) { r[i].h = 0; r[i].d = -r[i].d; app.pg.Oto("deru", i % 5, .5f, 0, 0); } }
            if (dan == 0) { int m = er.b.Count; if (tate) er.Tate(c, E.VH * .40f, 190, 32, 7); else if (m > 3) er.Tate(c, 138, 176, 26, 5); else er.Tate(c, 146, 176, 28, 7); } else { float a, b, w, hh; Naraberu(out a, out b, out w, out hh); } if (t < .7f || danT < .15f) return; if (te.modoru && dan == 1) { Narabi(0); return; }
            if (dan == 1 && Futa && er.ima < App.MEN && (te.hidariOsu || te.migiOsu)) { er.ima = (er.ima + 5) % 10; te.hidariOsu = te.migiOsu = false; app.pg.Oto("erabu", er.ima, .7f, 0, 0); }
            var s = er.Susumu(dt, ref te, app.pg); if (s == null) return; if (s == "hajime") app.Hajimeru(); else if (s == "tuduki") app.Tuduki(); else if (s == "men") Narabi(1); else if (s == "musubi") app.KaiwaHe("musubi"); else if (s == "modoru") Narabi(0); else if (s == "oto") app.Oto(); else if (s == "oya") app.Chizu(); else { int n = int.Parse(s.Substring(1)); if (app.Aku(n)) app.Eranda(n); else app.pg.Oto("dame", 0, .6f, 0, 0); }
        }
        float YukaY(float k) { return E.VW < 600 ? Sagyouba.OY + 600 + k * (E.VH - Sagyouba.OY - 620) / 12f : E.VH - 92 + k * 6.6f; }
        public override void Kaku()
        {
            E.Hako(E.hikari, 0, 0, E.VW, E.VH, E.C(0x808080)); bool tate = E.VW < 600; float c = M.Floor(E.VW * .5f); Sagyouba.Kaku(); for (int y = 0; y < 12; y++) for (int i = 0; i < 12; i++) if ((int)r[i].y == y) { float Y = YukaY(y), u = r[i].h >= 0 ? M.Sin(r[i].h / .4f * M.PI) * 10 : 0; Sagyouba.Kage(r[i].x, Y, 9); E.D(Dai.Kuruma(r[i].n, (int)(r[i].x / 3) & 1), r[i].x, Y - M.Floor(u), E.SIRO, 0, 0, r[i].d < 0); } tb.Kaku(); if (dan == 1) { MenKaku(); return; }
            var z = E.Get(tate ? "daiji2" : "daiji"); float ly = tate ? M.Floor(E.VH * .10f) : 24, yu = M.Floor(M.Sin(t) * 1.6f + .5f); E.Hako(0, 0, E.VW, ly + (tate ? 182 : 108), E.C(0x1a0e24, .42f)); E.Hako(0, ly + (tate ? 182 : 108), E.VW, 4, E.C(0x1a0e24, .2f)); { float q = M.C1((t - .2f) / .5f); E.D(E.fg, z, c, ly + yu - M.Floor((1 - M.Out(q)) * 20), E.C(0xffffff, q), 0, (int)(200 * (1 - q))); }
            float a = M.C1((t - .7f) * 3); E.Naka(12, c, ly - 15, "第二章　谷山・指宿　寄り道", E.C(0xfff0c4, a), E.C(0x1a0e1c, a)); er.Kaku(M.C1((t - .6f) * 4)); if (app.zen) E.Naka(12, c, E.VH - 14, "確かめ用（ぜんぶの面が ひらいています）", E.C(0xfff0c4, .9f), E.C(0x1a0e1c, .8f));
        }
        void MenKaku()
        {
            float x, y, w, hh; Naraberu(out x, out y, out w, out hh); E.Hako(0, 0, E.VW, E.VH, E.C(0x060a20, .55f * M.C1(danT * 5))); E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); E.Futo(x + 20, y + 12, "面を えらぶ", 0xffffff, 0xffd880, 0x5a2410); er.Kaku(M.C1(danT * 5)); for (int n = 1; n <= App.MEN; n++) { var q = er.b[n - 1]; if (!app.Aku(n)) { E.Hako(q.x + 3, q.y + 3, q.w - 6, q.h - 6, E.C(0x05060f, .45f)); continue; } for (int j = 0; j < 3; j++) E.D(E.Get((app.Hosi(n) >> j & 1) != 0 ? "hosis1" : "hosis0"), q.x + q.w + 13 + j * 16, q.y + 14); } string s = "★ " + app.Hosisu + "/30"; E.Moji(12, x + w - 20 - E.Haba(12, s), y + 17, s, E.C(0xffe97c), 9999, 0, E.C(0x05060f));
        }
    }
}

// 遊ぶ画面。十二台のラジコンに役を渡して、部品のねじを かごまで とどける
using System;
using System.Collections.Generic;

namespace Raji
{
    public sealed partial class Dai : Bamen
    {
        public readonly Men men; public Ban m; readonly Tubu tb = new Tubu(); readonly bool nidome; public bool mihonAsobi, otehon; readonly int make0;
        public enum D { Hajime, Asobu, Owari, Kekka, Yasumi } D dan = D.Hajime, moto; float dT; public int DanNow { get { return (int)dan; } }
        bool tate; public bool tomeru, hayai; public int yaku = -1, sel = -1, ue = -1; float cam, camM, ox, oy, px_, py_, koma, modT = -1, tomeT, hataT = 9; Erabu er; bool sin; int hosi, hosi0; readonly float[] hT = new float[3];
        static readonly string[] YK = { "kudaku", "horu", "noboru", "tomaru", "hasi", "kasa", "fue" }, YN = { "くだく", "ほる", "のぼる", "とまる", "はし", "かさ", "ふえ" };
        readonly Botan[] bY = new Botan[7]; readonly Botan bT = new Botan(), bH = new Botan(), bM = new Botan(), bP = new Botan();

        // ---- まきもどしで見せる、すこし前の様子 ----
        struct Sugata { public short x, y; public sbyte d; public byte s, f; } readonly List<Sugata[]> atoL = new List<Sugata[]>(); int modA, modB; List<TeK> modTe; int modKo;

        public Dai(Men men, bool nidome = false, int make = 0) { this.men = men; this.nidome = nidome; make0 = make; m = new Ban(men); for (int i = 0; i < 7; i++) bY[i] = new Botan { id = YK[i] }; Oku(); for (int i = 0; i < 7 && yaku < 0; i++) if (men.yaku[i] > 0) yaku = i; if (yaku == 6) yaku = -1; tx = -1; }
        public override void Hajime() { Jimen.Hajime(men.ba, m.M); app.pg.Kyoku(men.no == 10 ? "asobi4" : men.ba == "yuge" || men.ba == "taki" ? "asobi2" : men.ba == "hama" ? "asobi3" : "asobi1", 0); hosi0 = app.Hosi(men.no); cam = camM = M.Clamp(men.de[0] - E.VW * .5f, 0, Math.Max(0, Ban.W - E.VW)); TamaBasyo(); }
        public override void Kawaru(float w0, float h0) { Oku(); }
        public int KuruX() { return m.R.Count > 0 ? m.R[0].x : -1; }

        // ---- 置き場所 ----
        void Oku()
        {
            tate = E.VW < 600; float cx = M.Floor(E.VW * .5f); if (!tate)
            {
                ox = M.Floor((E.VW - Ban.W) * .5f); float am = E.VH - 360; oy = 26 + M.Floor(am * .5f); py_ = oy + Ban.H; px_ = ox; for (int i = 0; i < 7; i++) { var q = bY[i]; q.x = ox + 4 + i * 64; q.y = py_ + 5; q.w = 62; q.h = 61; }
                float x = ox + 456; foreach (var q in new[] { bT, bH, bM, bP }) { q.w = q == bP ? 32 : 47; q.h = 61; q.x = x; q.y = py_ + 5; x += q.w + 2; }
            }
            else
            {
                float am = M.Clamp(E.VH - 636, 0, 260); oy = 32 + M.Floor(am * .20f); mapY = oy + Ban.H + 9 + M.Floor(am * .10f); float y = mapY + 163 + M.Floor(am * .10f), h = 46 + M.Floor(am * .08f); float w = M.Floor((E.VW - 8) / 4f); int k = 0; foreach (var q in new[] { bT, bH, bM, bP }) { q.w = w - 3; q.h = h; q.x = 5 + k++ * w; q.y = y; }
                y += h + 6 + M.Floor(am * .05f); float w7 = M.Floor((E.VW - 8) / 7f), h7 = Math.Min(150, E.VH - y - 6 - M.Floor(am * .05f)); for (int i = 0; i < 7; i++) { var q = bY[i]; q.x = 5 + i * w7; q.y = y; q.w = w7 - 2; q.h = h7; } py_ = y; ox = 0;
            }
            camM = M.Clamp(camM, 0, Math.Max(0, Ban.W - E.VW)); cam = tate ? M.Clamp(cam, 0, Ban.W - E.VW) : 0; if (!tate) camM = 0;
        }
        float mapY; float X(float x) { return ox - M.Floor(cam + .5f) + x; } float Y(float y) { return oy + y; }

        void Dn(D d) { dan = d; dT = 0; }
        void O(string n, float p = 0, float v = 1, float wx = -1, float at = 0) { app.pg.Oto(n, p, v, wx < 0 ? 0 : M.Clamp((X(wx) - E.VW * .5f) / (E.VW * .6f), -.8f, .8f), at); }

        // ---- 1 こま ----
        public override void Susumu(float dt, ref Te q)
        {
            t += dt; dT += dt; if (dan == D.Yasumi) { YasumiSusumu(dt, ref q); return; } tb.Susumu(dt); hataT += dt; msT += dt; tomeT += dt; for (int i = 0; i < 7; i++) osY[i] += dt; utuT += dt; cam = M.Tikaku(cam, camM, 12, dt); if (M.Abs(cam - camM) < .3f) cam = camM;
            if (mihonAsobi && (q.osu || q.kettei || q.modoru || q.yasumi || q.tome || dT > 40 && dan == D.Asobu)) { app.Daimei(); return; }
            switch (dan)
            {
                case D.Hajime: if (dT > .35f && (q.osu || q.kettei || q.tome) || (nidome || mihonAsobi) && dT > .9f) { Dn(D.Asobu); O("hajime", 0, .8f); q.osu = q.kettei = q.tome = false; if (men.no == 1 && !otehon) Iu("はしってる 子に、やくを わたして みて。", 5); } break;
                case D.Asobu:
                    if (q.yasumi || q.osu && bP.In(q)) { Yasumi(); return; }
                    if (modT >= 0) { Modoru(dt); break; }
                    if (otehon) { if (q.osu && bH.In(q) || q.hayai) { hayai = !hayai; O("osu"); } } else Sousa(dt, ref q);
                    if (!tomeru && modT < 0) { koma += Math.Min(dt, .05f) * 60 * (hayai ? 3 : 1); while (koma >= 1) { koma -= 1; Koma(); if (dan != D.Asobu) break; } }
                    break;
                case D.Owari: Fukusi(dt); if (dT > 2.1f) { Dn(D.Kekka); KekkaHajime(); } break;
                case D.Kekka: KekkaSusumu(dt, ref q); break;
            }
        }
        int mihonI; public void Makaseru() { otehon = true; tomeru = false; }
        void Koma()
        {
            if (otehon) { var L = Men.MIHON[men.no - 1]; while (mihonI + 2 < L.Length && L[mihonI] <= m.t) { Utu((Yaku)L[mihonI + 1], L[mihonI + 2]); mihonI += 3; } if (tate && m.R.Count > 0) { Car a = null; foreach (var r in m.R) if (!r.Soto && (a == null || r.s != Su.Aruku && a.s == Su.Aruku)) a = r; if (a != null) camM = M.Clamp(a.x - E.VW * .5f, 0, Ban.W - E.VW); } }
            if (m.t % 6 == 0) { var s = new Sugata[m.R.Count]; for (int i = 0; i < s.Length; i++) { var r = m.R[i]; s[i] = new Sugata { x = (short)r.x, y = (short)r.y, d = (sbyte)r.d, s = (byte)r.s, f = (byte)((r.hiraku ? 1 : 0) | (r.Soto && r.st > 60 ? 2 : 0)) }; } int k = m.t / 6; if (k < atoL.Count) atoL.RemoveRange(k, atoL.Count - k); atoL.Add(s); }
            m.Koma(); foreach (var k in m.kawari) Jimen.Naosu(m.M, k[0], k[1], k[2], k[3]); m.kawari.Clear(); Kotogoto();
            if (m.Owari) { tomeru = false; hosi = m.Hosi(); Dn(D.Owari); bool k = hosi > 0; O(k ? "kati" : "make"); app.pg.Kyoku("", 9); if (k && m.goal == m.N) Iu("ぜんいん、ついた！", 3); }
        }
        void Kotogoto()
        {
            foreach (var e in m.ev)
            {
                var r = e.r; float x = X(r.x), y = Y(r.y); switch (e.na)
                {
                    case "deru": O("deru", r.n % 5, .5f, r.x); break; case "tuita": O("tuita", 0, M.Clamp(e.n / 60f, .2f, .6f), r.x); tb.Kemuri(x - 4, y - 2, -14); tb.Kemuri(x + 4, y - 2, 14); break;
                    case "gari": O("gari", r.s == Su.Horu ? -3 : 0, .45f, r.x); for (int i = 0; i < 3; i++) Kakera(r, r.s == Su.Horu); break; case "katai": O("katai", 0, .6f, r.x); tb.Hibana(x + r.d * 10, y - 6, 7); if (msT > 3) Iu("そこ、かたいよ！", 1.6f); break;
                    case "ita": O("ita", e.n, .5f, r.x); tb.Kemuri(x + r.d * 6, y, 0); break; case "hasiowari": O("hasiowari", 0, .5f, r.x); break; case "hiraku": O("hiraku", 0, .6f, r.x); break; case "morau": O("morau", 0, .6f, r.x); tb.Kirari(x, y - 12, E.C(0xffe97c), 5, 30); break;
                    case "make": if (r.mizu) { O("bocha", 0, .7f, r.x); tb.Sibuki(x, y - 4, 12); } else { O("korogaru", 0, .7f, r.x); for (int i = 0; i < 4; i++) tb.Kemuri(x + M.R(-8, 8), y - 4, M.R(-20, 20)); } Iu(r.mizu ? "あっ……！ あとで、ひろうね。" : "ひっくり かえっちゃった……。", 2.2f); break;
                    case "goal": hataT = 0; O("goal", KAI[Math.Min(11, e.n - 1)], .8f, r.x); for (int i = 0; i < 5; i++) tb.Kirari(x, y - 16, E.C(i % 2 == 0 ? 0xffe97c : 0xffffff), 8, 60); tb.Hana(x, y - 18, 40); tb.Hikari(x, y - 10, .7f, 0xc0a040, .5f); if (r.n == 12) Iu("じゅうにごうも、きた！", 2.2f); else if (e.n == 1) Iu("きた！ いちばん のり！", 2); else if (e.n == men.hituyou) Iu("これで たりるよ。あとは、みんな いっしょに！", 2.6f); break;
                }
            }
            if (!muri && m.Muri && !m.Owari) { muri = true; Iu("たりないかも……。まえに もどして みる？", 4); modHikaru = true; }
        }
        static readonly int[] KAI = { 0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28 }; bool muri, modHikaru;
        void Kakera(Car r, bool sita) { int c = men.ba == "niwa" ? 0x96623c : men.ba == "hama" ? 0xe4c88c : men.ba == "taki" ? 0x84b04c : 0xc49058; tb.Kakera(X(r.x) + (sita ? M.R(-6, 6) : r.d * M.R(6, 11)), Y(r.y) - (sita ? 2 : M.R(2, 12)), sita ? M.R(-50, 50) : -r.d * M.R(20, 60), M.R(-90, -30), c); }

        // ---- 操作 ----
        readonly float[] osY = { 9, 9, 9, 9, 9, 9, 9 }; float utuT = 9; bool nazo, ugoita, mapN; float nx, nc; int utuN;
        public bool Utu(Yaku k, int n)
        {
            if (!m.Utu(k, n)) { O("dame", 0, .6f); return false; } osY[(int)k] = 0; if (k == Yaku.Fue) { O("fue", 0, .9f); fueT = 0; } else { var r = m.R[n - 1]; utuT = 0; utuN = n; O(k == Yaku.Tomaru && r.s != Su.Tomaru ? "hanasu" : "watasu", (int)k < 3 ? 0 : 4, .8f, r.x); tb.Wa(X(r.x), Y(r.y) - 7, E.C((int)k < 3 ? 0xff9a84 : 0x84d4ff)); }
            return true;
        }
        float fueT = 9;
        void Erabu_(int i) { if (i < 0 || i > 6) return; if (i == 6) { if (men.yaku[6] > 0) Utu(Yaku.Fue, 0); return; } if (men.yaku[i] <= 0) { O("dame", 0, .5f); return; } yaku = i; osY[i] = 0; O("erabu", i, .7f); }
        void Tugi(int d) { for (int i = 1; i < 7; i++) { int k = ((yaku < 0 ? 0 : yaku) + d * i + 12) % 6; if (men.yaku[k] > 0) { Erabu_(k); return; } } }
        /// <summary>いちばん近い車。渡せる車を さきに えらぶ</summary>
        int Tikai(float x, float y, float r0) { int o = -1; float b = 1e9f; foreach (var r in m.R) { if (r.Soto) continue; float dx = X(r.x) - x, dy = Y(r.y) - 7 - y, d = M.Sqrt(dx * dx + dy * dy); if (d > r0) continue; if (yaku < 0 || !m.Dekiru((Yaku)yaku, r)) d += r0; if (d < b) { b = d; o = r.n; } } return o; }
        void Yoko(int d) { Car a = sel > 0 && sel <= m.R.Count ? m.R[sel - 1] : null, o = null; if (a != null && a.Soto) a = null; float x0 = a == null ? d > 0 ? -1 : 999 : a.x + a.n * .01f, b = 1e9f; for (int p = 0; p < 2 && o == null; p++) { foreach (var r in m.R) { if (r.Soto) continue; float k = (r.x + r.n * .01f - x0) * d; if (k > .001f && k < b) { b = k; o = r; } } x0 = d > 0 ? -1 : 999; } if (o != null) { sel = o.n; O("erabu", 2, .5f); } }
        void Tomete() { tomeru = !tomeru; tomeT = 0; O(tomeru ? "tome" : "ugoku", 0, .8f); }
        void Sousa(float dt, ref Te q)
        {
            fueT += dt; if (q.tome) Tomete(); if (q.hayai) { hayai = !hayai; O("osu"); } if (q.modosu || q.modoru) { ModosuHajime(); return; } if (q.fue) Erabu_(6); if (q.suuji > 0) Erabu_(q.suuji - 1); if (q.kaeru || q.ueOsu) Tugi(-1); if (q.doro || q.sitaOsu) Tugi(1); if (q.hidariOsu) Yoko(-1); if (q.migiOsu) Yoko(1);
            if (sel > 0 && m.R.Count >= sel && m.R[sel - 1].Soto) sel = -1; if (q.kettei) { if (sel < 0) Yoko(1); if (sel > 0) Watasu(sel); } if (tate && !app.yubi && sel > 0) camM = M.Clamp(m.R[sel - 1].x - E.VW * .5f, 0, Ban.W - E.VW);
            bool naka = q.y >= oy - 6 && q.y < oy + Ban.H + 2; ue = naka && !q.yubi && !nazo ? Tikai(q.x, q.y, 24) : -1; if (q.ugoku && !q.yubi) { if (ue > 0) sel = -1; }
            if (q.osu)
            {
                if (bT.In(q)) { Tomete(); return; } if (bH.In(q)) { hayai = !hayai; O("osu"); return; } if (bM.In(q)) { ModosuHajime(); return; } for (int i = 0; i < 7; i++) if (bY[i].In(q)) { Erabu_(i); return; }
                if (tate && q.y >= mapY && q.y < mapY + 160) { mapN = true; }
                else if (naka) { if (tate) { nazo = true; ugoita = false; nx = q.x; nc = camM; } else Fureru(q.x, q.y, q.yubi); }
            }
            if (mapN) { if (q.ima) camM = M.Clamp((q.x - 8) / .6f - E.VW * .5f, 0, Ban.W - E.VW); else mapN = false; }
            if (nazo) { if (q.ima) { if (M.Abs(q.x - nx) > 9) ugoita = true; if (ugoita) { camM = M.Clamp(nc - (q.x - nx), 0, Ban.W - E.VW); cam = camM; } } else { nazo = false; if (!ugoita && q.y < 9000) Fureru(q.x, q.y, q.yubi); } }
        }
        void Fureru(float x, float y, bool yubi) { int n = Tikai(x, y, yubi ? 34 : 24); if (n < 0) return; sel = -1; Watasu(n); }
        void Watasu(int n)
        {
            if (yaku < 0) { Iu("さきに、やくを えらんでね。", 2); O("dame", 0, .5f); return; } if (!Utu((Yaku)yaku, n)) { var r = m.R[n - 1]; Iu(m.nokori[yaku] <= 0 && r.s != Su.Tomaru ? "その やくは、もう ないよ。" : yaku == 1 ? "そこは、ほれないみたい。" : "いまは、わたせないよ。", 1.6f); } }

        // ---- 5 秒もどす ----
        void ModosuHajime() { if (m.t < 30 || otehon) { O("dame", 0, .5f); return; } modT = 0; modKo = Math.Max(0, m.t - 300); modTe = new List<TeK>(); foreach (var k in m.te) if (k.t < modKo) modTe.Add(k); modA = Math.Min(atoL.Count - 1, m.t / 6); modB = modKo / 6; O("modosu", 0, .9f); modHikaru = false; muri = false; sel = -1; nazo = false; }
        void Modoru(float dt) { modT += dt; if (modT < .55f) return; modT = -1; m = Ban.Saisei(men, modTe, modKo); Jimen.Naosu(m.M, 0, 0, Ban.W, Ban.H); tomeru = true; tomeT = 0; koma = 0; }

        // ---- 休みと結果 ----
        void Yasumi() { moto = dan; dan = D.Yasumi; er = new Erabu().Add("tuduke", "つづける").Add("nao", "はじめから"); if (!otehon) er.Add("tehon", "お手本を 見る"); er.Add("oto", "音", () => app.Otoji()).Add("men", "面を えらぶ").Add("dai", "題の画面へ"); if (app.oya) er.Add("oya", "マップへ もどる"); O("osu"); app.pg.Yobu("yasumi 1"); nazo = mapN = false; }
        void YasumiSusumu(float dt, ref Te q) { er.Tate(E.VW * .5f, E.VH * .5f - er.b.Count * 16 + 12, 170, 26, 6); if (q.tome) q.kettei = true; if (q.yasumi || q.modoru) { Tuduke(); return; } var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r == "tuduke") Tuduke(); else Yaru(r); }
        void Tuduke() { dan = moto; app.pg.Yobu("yasumi 0"); O("osu"); }
        void Yaru(string r) { if (r == "nao") app.Mou(this); else if (r == "tehon") app.Tehon(men.no); else if (r == "oto") app.Oto(); else if (r == "men") app.MenErabi(); else if (r == "dai") app.Daimei(); else if (r == "oya") app.Chizu(); else if (r == "tugi") app.Tugi(this); else if (r == "modosu") { Dn(D.Asobu); app.pg.Kyoku(men.no == 10 ? "asobi4" : men.ba == "yuge" || men.ba == "taki" ? "asobi2" : men.ba == "hama" ? "asobi3" : "asobi1", 0); ModosuHajime(); } }
        void KekkaHajime()
        {
            er = new Erabu(); if (otehon) { er.Add("nao", "自分で やってみる").Add("men", "面を えらぶ"); return; } sin = app.Kekka(this, hosi); if (hosi > 0) er.Add("tugi", "つぎへ").Add("nao", "もう一度").Add("men", "面を えらぶ"); else { er.Add("modosu", "5秒 もどす").Add("nao", "はじめから"); if (app.Make(men.no) >= 2) er.Add("tehon", "お手本を 見る"); er.Add("men", "面を えらぶ"); }
            for (int i = 0; i < 3; i++) hT[i] = -1; if (hosi > 0) { int k = 0; for (int i = 0; i < 3; i++) if ((hosi >> i & 1) != 0) O("hosi", k * 4, .8f, -1, .35f + .32f * k++); }
        }
        void KekkaSusumu(float dt, ref Te q) { float x, y, w, h; Waku(out x, out y, out w, out h); int n = er.b.Count; float bw = Math.Min(118, (w - 24) / n - 6); er.Yoko(x + w * .5f, y + h - 38, bw, 27, 6); if (q.tome) q.kettei = true; if (dT < .5f) return; if (!app.yubi && q.modosu) q.modoru = true; var r = er.Susumu(dt, ref q, app.pg); if (r != null) Yaru(r); }
        void Waku(out float x, out float y, out float w, out float h) { w = Math.Min(E.VW - 12, er != null && er.b.Count > 3 ? 470 : 400); h = otehon ? 110 : 196; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - h) * .5f) - (tate ? 60 : 10); }
        void Fukusi(float dt) { if (hosi > 0 && M.R() < dt * 30) tb.Hana(X(men.goal[0]) + M.R(-60, 60), Y(men.goal[1]) - M.R(30, 90), 20); }
    }
}

// 遊ぶ画面。台所から出た皿を取って、ほしがっている人へ。紅は三枚はこび、蒼は注文をおぼえる
using System;
using System.Collections.Generic;

namespace Haizen
{
    public sealed partial class Dai : Bamen
    {
        public readonly Men men; public readonly Mise m; readonly Heya hy; readonly Tubu tb = new Tubu(); Bot bot; readonly bool nidome; public bool mihonAsobi; readonly bool yuru;
        public enum D { Hajime, Asobu, Owari, Kekka, Yasumi } D dan = D.Hajime, moto; float dT; public int DanNow { get { return (int)dan; } } bool tate; float cx;
        public Dai(Men men, bool nidome = false, bool yuru = false) { this.men = men; this.nidome = nidome; this.yuru = yuru; var a = new Ma(E.VW, E.VH); m = new Mise(men, a, (int)(App.Toki * 1000) % 99991 + 7, yuru); hy = new Heya(a); tate = a.tate; cx = a.cx; }
        public override void Hajime() { app.pg.Kyoku(men.saigo ? "neru" : men.no == 8 ? "mise3" : men.no <= 2 ? "mise1" : men.no <= 5 ? "mise2" : "mise3", men.saigo ? 2 : 0); Oku(); if (men.saigo) Narabi(); }
        /// <summary>結びの前：食べている人たちと、眠っている二人</summary>
        void Narabi() { int[] z = { 0, 1, 20, 21, 12, 13, 2, 3, 10, 7, 8, 9 }; for (int i = 0; i < 12; i++) { var q = new Kyaku { ban = i, hito = z[i], seki = i, x = m.ma.SX(i), y = m.ma.SY(i), k = z[i] >= 20 ? Kyo.Matu : Kyo.Taberu, ryori = z[i] >= 20 ? z[i] : (i * 5 + 2) % 9, gaman = 9999, gmax = 9999, kie = 9999 }; m.kyaku.Add(q); } m.tana[2] = new Sara { ryori = 20, t = 9 }; m.tana[3] = new Sara { ryori = 21, t = 9 }; m.ko[0].x = m.ma.tx[1] + 78; m.ko[0].y = m.ma.ty[1] + 20; m.ko[0].hidari = true; }
        public override void Kawaru(float w0, float h0) { var a = new Ma(E.VW, E.VH); m.Kaeru(a); hy.ma = a; tate = a.tate; cx = a.cx; Oku(); }

        // ---- 押す所 ----
        readonly Botan bP = new Botan { id = "yasumi" }; readonly Botan[] bK = { new Botan(), new Botan() };
        void Oku() { bP.x = E.VW - 36; bP.y = 4; bP.w = 32; bP.h = 30; for (int i = 0; i < 2; i++) { var q = bK[i]; if (tate) { q.w = Math.Min(190, E.VW * .5f - 10); q.h = 56; q.x = i == 0 ? cx - q.w - 4 : cx + 4; q.y = E.VH - 62; } else { q.w = 54; q.h = 92; q.x = i == 0 ? Math.Max(3, cx - 330) : Math.Min(E.VW - 57, cx + 276); q.y = E.VH - 97; } } }
        int Tana(float x, float y) { var a = m.ma; if (y < a.dai - 34 || y > a.dai + 17) return -1; for (int i = 0; i < Ma.TANA; i++) if (M.Abs(x - a.KX(i)) < 28 && m.tana[i] != null) return i; return -1; }
        int Seki(float x, float y) { var a = m.ma; for (int j = 5; j >= 0; j--) { if (y > a.ty[j] + 8 || y < a.ty[j] - 104 || M.Abs(x - a.tx[j]) > 64) continue; int s = j * 2 + (x < a.tx[j] ? 0 : 1); var q = m.SekiNoHito(s); if (q != null && (q.k == Kyo.Matu || q.k == Kyo.Iu)) return s; if (y > a.ty[j] - 62) return -2; } return -1; }

        // ---- 1 こま ----
        void Dn(D d) { dan = d; dT = 0; } Erabu er; int botN; public void Makaseru(int n) { botN = n; if (bot == null) bot = new Bot(m, n, 5); } public void Jibun() { botN = 0; bot = null; } void O(string n, float p = 0, float v = 1, float x = -1, float at = 0) { app.pg.Oto(n, p, v, x < 0 ? 0 : M.Clamp((x - cx) / (E.VW * .6f), -.8f, .8f), at); }
        float asiD, hiyoT = 9, wakT, msT = 99, kakiT = 9, byo = 99; string ms = ""; int yarinaosi; bool sosita; struct Tob { public float x, y, t; public string s; public int k; } readonly List<Tob> tob = new List<Tob>(); void Tobu(float x, float y, string s, int k) { if (tob.Count > 20) tob.RemoveAt(0); tob.Add(new Tob { x = x, y = y, s = s, k = k }); } void Iu(string s) { ms = s; msT = 0; }
        readonly Dictionary<int, float> hazu = new Dictionary<int, float>();
        public override void Susumu(float dt, ref Te q)
        {
            t += dt; dT += dt; if (dan == D.Yasumi) { YasumiSusumu(dt, ref q); return; } hy.Susumu(dt); tb.Susumu(dt); msT += dt; kakiT += dt; hoT += dt; hoK += dt; for (int i = 0; i < tob.Count; i++) { var a = tob[i]; a.t += dt; tob[i] = a; if (a.t > 1) tob.RemoveAt(i--); } hy.hi = men.saigo ? 1 : men.no == 8 ? m.t / men.jikan : M.C1((men.no - 1 + M.C1(m.t / men.jikan)) / 6f);
            if (mihonAsobi && (q.osu || q.kettei || q.modoru || q.yasumi || dT > 24 && dan == D.Asobu)) { app.Dai(); return; }
            switch (dan)
            {
                case D.Hajime: if (dT > (men.saigo ? .9f : nidome ? .8f : 2.1f) || (q.osu || q.kettei) && dT > .4f) { Dn(D.Asobu); if (!men.saigo) O("kaiten", 0, .8f); q.osu = q.kettei = false; } break;
                case D.Asobu: if (q.yasumi || q.osu && bP.In(q)) { Yasumi(); return; } if (bot != null) bot.Susumu(dt); else Sousa(dt, ref q); m.Susumu(dt); Kotogoto(); Asi(dt); if (!men.saigo && m.nokori < 10 && (int)m.nokori != (int)byo) { byo = m.nokori; O("byo", 0, .6f); } break;
                case D.Owari: if (dT > (men.saigo ? 1.6f : 1.7f)) { if (men.saigo) { app.KaiwaHe("musubi"); dT = -99; } else if (dT > 0) { Dn(D.Kekka); KekkaHajime(); } } break; case D.Kekka: KekkaSusumu(dt, ref q); break;
            }
            if (M.R() < dt * .35f && !tate) tb.Hana(-4, M.R(m.ma.dai, E.VH * .6f));
        }
        void Asi(float dt) { foreach (var c in m.ko) if (c.ugoku && c == m.ko[m.ima] && (int)(c.aruku / 26) != (int)asiD) { asiD = (int)(c.aruku / 26); O("asi", c.who == 0 ? 2 : -2, .3f, c.x); } }
        void Sousa(float dt, ref Te q)
        {
            var c = m.ko[m.ima]; if (q.kaeru) m.Koutai();
            float ax = q.juji, ay = (q.sita ? 1 : 0) - (q.ue ? 1 : 0); c = m.ko[m.ima]; if (ax != 0 || ay != 0) { if (c.miti != null || c.yotei.Count > 0) m.Tomaru(c); m.Aruku(c, ax, ay, dt); c.ugoku = true; key = true; sosita = true; } if (q.kettei) { key = true; if (!m.Te(c)) hazuT = 0; }
            hazuT += dt; if (!q.osu) return; if (q.yubi) key = false; for (int i = 0; i < m.ko.Length; i++) if (bK[i].In(q) && m.ko.Length > 1) { if (m.ima != i) m.Koutai(); return; } key = false; sosita = true;
            int k = Tana(q.x, q.y), s = k >= 0 ? -1 : Seki(q.x, q.y); if (k >= 0) { if (c.mokuK == k) return; m.Sasu(c, k, -1, true); O("sasu", 0, .5f, q.x); return; } if (s >= 0) { if (c.mokuH == s) return; m.Sasu(c, -1, s, true); O("sasu", 3, .5f, q.x); return; }
            for (int i = 0; i < m.ko.Length; i++) { var z = m.ko[i]; if (i != m.ima && M.Abs(q.x - z.x) < 17 && q.y > z.y - 50 && q.y < z.y + 6) { m.Koutai(); return; } } if (s == -2 || q.y < m.ma.dai + 14) return; m.Iku(c, q.x, q.y); mX = q.x; mY = q.y; mT = 0;
        }
        bool key; float hazuT = 9, mX, mY, mT = 9;
        void Kotogoto()
        {
            foreach (var e in m.koto)
            {
                float uy = e.q != null ? m.ma.ty[e.q.seki / 2] - 62 : e.y; switch (e.na)
                {
                    case "kuru": O("to", M.Ri(3), .35f, e.x); break; case "iu": O("iu", e.q.hito % 5, .5f, e.x); break; case "deki": O("deki", 0, .6f, e.x); for (int i = 0; i < 4; i++) tb.Kemuri(e.x + M.R(-10, 10), e.y - 10); break; case "futa": O("futa", 0, .4f, e.x); break; case "suwaru": O("iu", 0, .3f, e.x); break;
                    case "toru": O("toru", e.n * 2, .7f, e.x); tb.Kirari(e.x, e.y - 10, E.C(0xfff0c0), 8, 30); break; case "ippai": O("dame", 0, .6f, e.x); Iu(e.ko.who == 0 ? "紅が 持てるのは、三枚まで" : "蒼が 持てるのは、二枚まで"); break;
                    case "kiku": O("iu", 3, .5f, e.x); break; case "tigau": O("tigau", 0, .9f, e.x); Tobu(e.x, uy, men.saigo ? "あれ？" : "ちがうよ", 2); wakT = .25f; if (!men.saigo && m.matigai == 1) Iu("料理が ちがう。注文を、もう一度 見て"); break;
                    case "todoku": O("todoku", Math.Min(m.tuzuki, 14), .9f, e.x); tb.Hajike(e.x, m.ma.ty[e.q.seki / 2] - 30, 8, 60); if (!men.saigo) Tobu(e.x, uy, "+" + e.n, 0); tb.Hikari(e.x, e.y - 20, .7f, 0xb07030, .5f); hoT = 0; break;
                    case "wa": O("wa", 0, 1); kakiT = 0; app.pg.Kyoku("", 1); foreach (var v in m.kyaku) if (v.Suwaru) tb.Hajike(v.x, m.ma.ty[v.seki / 2] - 50, 5, 50); break; case "waowari": app.pg.Kyoku("", 0); break;
                    case "iraira": O("iraira", 0, .6f, e.x); break; case "akirame": O("akirame", 0, .8f, e.x); Tobu(e.x, uy, "-50", 2); break; case "sekigae": O("sekigae", 0, .6f, e.x); Tobu(e.x, uy, "席がえ！", 1); break; case "gotisou": O("gotisou", e.q.hito % 4, .4f, e.x); Tobu(e.x, uy + 10, "ごちそうさま", 1); break;
                    case "koutai": O("koutai", e.n * -3, .7f, e.x); hoK = 0; break; case "owari": O("owari", 0, 1); Dn(D.Owari); app.pg.Kyoku("", 9); break;
                }
            }
            m.koto.Clear(); if (men.saigo && dan == D.Asobu) { bool nai = false; foreach (var v in m.kyaku) if (v.hito >= 20 && v.k == Kyo.Matu) nai = true; if (!nai) { Dn(D.Owari); } }
        }
        float hoT = 9, hoK = 9;

        // ---- 休みと結果 ----
        void Yasumi() { moto = dan; dan = D.Yasumi; er = new Erabu().Add("tuduke", "つづける").Add("nao", "はじめから").Add("oto", "音", () => app.Otoji()).Add("men", "面を えらぶ").Add("dai", "題の画面へ"); if (app.oya) er.Add("oya", "マップへ もどる"); O("osu"); app.pg.Yobu("yasumi 1"); }
        void YasumiSusumu(float dt, ref Te q) { er.Tate(cx, E.VH * .5f - er.b.Count * 16 + 12, 176, 26, 6); if (q.yasumi || q.modoru) { dan = moto; app.pg.Yobu("yasumi 0"); return; } var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r != "oto") app.pg.Yobu("yasumi 0"); if (r == "tuduke") dan = moto; else if (r == "nao") app.Mou(this, yuru); else if (r == "oto") app.Oto(); else if (r == "men") app.MenErabi(); else if (r == "dai") app.Dai(); else app.Chizu(); }
        int hosi, hosiN; float[] hT = { 9, 9, 9 }; bool sin; float tenM;
        void KekkaHajime() { hosi = m.Hosi(); if (yuru) hosi = Math.Min(hosi, 1); sin = app.Kekka(this, hosi); er = new Erabu(); if (men.no == 8) er.Add("mou", "もう一度").Add("dai", "題の画面へ"); else if (hosi > 0) er.Add("tugi", "つぎへ").Add("mou", "もう一度"); else { er.Add("mou", "もう一度"); if (app.Make(men.no) >= 2) er.Add("yuru", "ゆっくり あそぶ"); else er.Add("men", "面を えらぶ"); } O(hosi > 0 ? "kati" : "make"); if (hosi > 0) for (int i = 0; i < 20; i++) tb.Hana(M.R(0, E.VW), M.R(-60, 20), 20); }
        void KekkaSusumu(float dt, ref Te q)
        {
            tenM = M.Lerp(0, m.ten, M.C1((dT - .3f) / .7f)); if (dT > .3f && dT < 1 && (int)(dT * 16) != (int)((dT - dt) * 16)) O("kazu", dT * 8, .3f); for (int i = 0; i < 3; i++) hT[i] += dt; if (hosiN < hosi && dT > 1.1f + hosiN * .32f) { hT[hosiN] = 0; O("hosi", hosiN * 4, .9f); hosiN++; } float x, y, w, h; Ban(out x, out y, out w, out h); er.Yoko(cx, y + h - 40, tate ? 132 : 136, 28, 10); if (dT < .8f) return; var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r == "tugi") app.Tugi(this); else if (r == "mou") app.Mou(this, yuru); else if (r == "yuru") app.Mou(this, true); else if (r == "men") app.MenErabi(); else app.Dai();
        }
        void Ban(out float x, out float y, out float w, out float h) { w = Math.Min(330, E.VW - 16); h = 208; x = M.Floor(cx - w * .5f); y = M.Floor(E.VH * .5f - h * .5f + 14); }
    }
}

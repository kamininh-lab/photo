// 遊ぶ画面。入り江の底のサンゴにとりついた影を、色をそろえた光で消していく
using System;
using System.Collections.Generic;

namespace Siomati
{
    public sealed partial class Dai : Bamen
    {
        public Men men; public Ban m; readonly Umi umi = new Umi(); readonly Tubu tb = new Tubu(); Bot bot; readonly bool nidome; public bool mihonAsobi; readonly bool yuru;
        public enum D { Hajime, Asobu, Owari, Kekka, Yasumi } D dan = D.Hajime, moto; float dT; public int DanNow { get { return (int)dan; } } bool tate; float cx, sui, bx, by, sx, sy; int c; public int nami, tenMae; bool kati;
        public Dai(Men men, bool nidome = false, bool yuru = false) { this.men = men; this.nidome = nidome; this.yuru = yuru; m = Atarasii(); Oku(); }
        Ban Atarasii() { return new Ban(men, (uint)((int)(App.Toki * 1000) % 99991 + 7 + nami * 131), yuru); }
        public override void Hajime() { app.pg.Kyoku(men.nusi > 0 ? "nusi" : men.suu > 0 ? "asobi3" : men.sio > 0 ? "asobi2" : "asobi1", 0); umi.iki = .0f; if (men.no > 1) umi.Kazu(Math.Min(6, men.no / 2)); }
        public override void Kawaru(float w0, float h0) { Oku(); }

        // ---- 置き場所 ----
        readonly Botan bP = new Botan { id = "yasumi" }, bM = new Botan { id = "manta" }; readonly Botan[] bK = { new Botan { id = "hidari" }, new Botan { id = "migi" }, new Botan { id = "sita" }, new Botan { id = "mae" }, new Botan { id = "ato" } };
        void Oku()
        {
            tate = E.VW <= E.VH; cx = M.Floor(E.VW * .5f); c = E.VH >= 470 ? 28 : 20; bx = cx - c * 4; if (!tate) { by = E.VH < 400 ? 29 : M.Floor((E.VH - c * 16) * .5f) + 6; sui = by + 62; sx = M.Floor(bx * .5f) - 2; sy = sui; } else { float am = Math.Max(0, E.VH - 640); by = 108 + M.Floor(am * .30f); sui = by - 22; sx = 104; sy = sui; }
            bP.w = 30; bP.h = 28; bP.x = E.VW - 34; bP.y = 4;
            if (tate) { float y = by + c * 16 + 12, h = Math.Min(70, E.VH - y - 6), w = M.Floor((E.VW - 24) / 5f); for (int i = 0; i < 5; i++) { var q = bK[i == 2 ? 1 : i == 1 ? 2 : i == 3 ? 4 : i == 4 ? 3 : i]; q.x = 4 + i * (w + 4); q.y = y; q.w = w; q.h = h; } bM.w = bx - 14; bM.h = 84; bM.x = 3; bM.y = by + c * 16 - 88; }
            else { float w = Math.Min(64, (bx - 20) / 3 - 4), h = 56, y = E.VH - h - 6; bK[0].x = 6; bK[2].x = 10 + w; bK[1].x = 14 + w * 2; bK[4].x = E.VW - 10 - w * 2 - 10; bK[3].x = E.VW - 6 - w - 4; for (int i = 0; i < 5; i++) { bK[i].y = y; bK[i].w = i < 3 ? w : w + 4; bK[i].h = h; } bM.w = 168; bM.h = 52; bM.x = M.Floor(sx - 84); bM.y = sui + 104; }
        }
        float GX(float x) { return bx + x * c; } float GY(float y) { return by + y * c; }

        // ---- 1 こま ----
        void Dn(D d) { dan = d; dT = 0; } Erabu er; int botN; public void Makaseru(int n) { botN = n; if (bot == null) bot = new Bot(m, n, 5); } public void Jibun() { botN = 0; bot = null; } void O(string n, float p = 0, float v = 1, float x = -1, float at = 0) { app.pg.Oto(n, p, v, x < 0 ? 0 : M.Clamp((x - cx) / (E.VW * .6f), -.8f, .8f), at); }
        float msT = 99, teT = 9, sioT = 99, renT = 9, mnT = 99, fuT = 9; int renN, mnY; string ms = ""; struct Tob { public float x, y, t; public string s; public int k; } readonly List<Tob> tob = new List<Tob>(); void Tobu(float x, float y, string s, int k) { if (tob.Count > 14) tob.RemoveAt(0); tob.Add(new Tob { x = x, y = y, s = s, k = k }); } void Iu(string s) { ms = s; msT = 0; }
        struct Hk { public float x0, y0, x1, y1, t, tome; public int iro; } readonly List<Hk> hk = new List<Hk>();      // とぶ光のすじ
        float suuF; int kesi0;
        public override void Susumu(float dt, ref Te q)
        {
            t += dt; dT += dt; if (dan == D.Yasumi) { YasumiSusumu(dt, ref q); return; } umi.Susumu(dt); tb.Susumu(dt); msT += dt; teT += dt; sioT += dt; renT += dt; mnT += dt; fuT += dt; for (int i = 0; i < tob.Count; i++) { var a = tob[i]; a.t += dt; tob[i] = a; if (a.t > 1) tob.RemoveAt(i--); } for (int i = 0; i < hk.Count; i++) { var a = hk[i]; a.t += dt; hk[i] = a; if (a.t > a.tome) hk.RemoveAt(i--); }
            float susumi = m.kageMoto == 0 ? 0 : 1 - m.kage / (float)Math.Max(1, m.kageMoto); if (men.nusi > 0) susumi = 1 - m.hp / (float)men.nusi; if (dan == D.Owari && kati || dan == D.Kekka && kati) susumi = 1; else susumi = M.C1(susumi) * .62f; umi.iki = M.Tikaku(umi.iki, susumi, 1.6f, dt); umi.Kazu((int)(susumi * 16));
            if (mihonAsobi && (q.osu || q.kettei || q.modoru || q.yasumi || dT > 26 && dan == D.Asobu)) { app.Dai(); return; }
            switch (dan)
            {
                case D.Hajime: if (dT > (nidome || men.setu == "" ? 1.0f : 4.2f) || (q.osu || q.kettei) && dT > .4f) { Dn(D.Asobu); O("kaiten", 0, .8f); q.osu = q.kettei = false; yT = -1; } break;
                case D.Asobu: if (q.yasumi || q.osu && bP.In(q)) { Yasumi(); return; } bool sita = false; if (bot != null) { bot.Susumu(dt); sita = bot.sita; } else sita = Sousa(dt, ref q); m.Susumu(dt, sita); Kotogoto(); break;
                case D.Owari: if (dT > (kati ? 2.3f : 1.8f)) { if (kati && men.no == 11) { Tuginami(); break; } Dn(D.Kekka); KekkaHajime(); } else if (kati && M.R() < dt * 26) tb.Kirari(M.R(bx, bx + c * 8), M.R(by + c * 6, by + c * 16), E.C(new[] { 0xffb0a8, 0xa0e4ff, 0xffe880 }[M.Ri(3)]), 4, 24); break; case D.Kekka: KekkaSusumu(dt, ref q); break;
            }
        }
        void Tuginami() { nami++; int s = m.ten, mn = m.manta; men = Men.Yoru(nami); m = Atarasii(); m.ten = s; m.manta = mn; bot = null; kati = false; Dn(D.Hajime); }

        // ---- 操作。キー：左右で動かし、上・Z・Space で右へ回し、X・Q で左へ回す。下で速く。C・E でマンタ。指：なぞる・ふれる・下へはじく ----
        float yT = -1, yK; int yD; bool nazo, ugoita, fure; float nx, ny, nT, ny0; int sumi, osK = -1, sitaTe = -1; bool sitaN;
        void Yoko(int d) { if (m.Yoko(d)) O("ugoku", 0, .5f, GX(m.px)); } void Mawasu(int d) { if (m.Mawasu(d)) O("mawasu", d > 0 ? 2 : 0, .6f, GX(m.px)); } void Manta() { if (!m.Manta() && m.dan == Dan.Oti) O("dame", 0, .5f); }
        bool Sousa(float dt, ref Te q)
        {
            int d = 0; if (q.hidari || q.juji < -.5f) d = -1; if (q.migiKey || q.juji > .5f) d = 1; if (q.hidariOsu) { Yoko(-1); yD = -1; yT = 0; } else if (q.migiOsu) { Yoko(1); yD = 1; yT = 0; }
            if (q.ueOsu || q.kettei) Mawasu(1); if (q.kaeru || q.modoru) Mawasu(-1); if (q.doro) Manta(); bool sita = q.sita;
            if (q.osu)
            {
                osK = -1; fure = q.yubi; for (int i = 0; i < 5; i++) if (fure && bK[i].In(q)) osK = i; if (bM.In(q)) { Manta(); osK = 9; }
                if (osK == 0) { Yoko(-1); yD = -1; yT = 0; } else if (osK == 1) { Yoko(1); yD = 1; yT = 0; } else if (osK == 3) Mawasu(1); else if (osK == 4) Mawasu(-1); else if (osK < 0) { nazo = true; ugoita = false; nx = q.x; ny = ny0 = q.y; nT = 0; sumi = m.te; sitaN = false; }
            }
            if (q.ima && osK == 0) d = -1; if (q.ima && osK == 1) d = 1; if (q.ima && osK == 2) sita = true;
            if (nazo)
            {
                nT += dt; if (q.ima && sumi == m.te) { while (q.x - nx > c) { nx += c; Yoko(1); ugoita = true; } while (q.x - nx < -c) { nx -= c; Yoko(-1); ugoita = true; } if (q.y - ny0 > c * 1.3f && nT > .22f) { sitaN = true; ugoita = true; } if (sitaN) sita = true; }
                if (q.hanasu) { nazo = false; if (sumi == m.te) { if (!ugoita && nT < .3f && q.y - ny0 > 34 && q.y < 9000) { m.Otosu(); O("otosu", 0, .7f); } else if (!ugoita && nT < .4f && M.Abs(q.x - nx) < 12 && M.Abs(q.y - ny0) < 14) Mawasu(1); } } else if (!q.ima) nazo = false;
            }
            if (d != 0 && d == yD && yT >= 0) { yT += dt; if (yT > .18f) { yK += dt; while (yK > .045f) { yK -= .045f; Yoko(d); } } } else if (d != yD) { yT = d == 0 ? -1 : 0; yK = 0; yD = d; }
            if (q.hanasu) osK = -1; if (!sita) sitaTe = -1; else if (sitaTe < 0) sitaTe = m.te; return sita && sitaTe == m.te;
        }

        void Kotogoto()
        {
            foreach (var e in m.koto)
            {
                float X = GX(e.x + .5f), Y = GY(e.y + .5f); switch (e.na)
                {
                    case "oku": O("oku", 0, .5f, X); teT = 0; break; case "tuku": O("tuku", 0, .4f); break;
                    case "kesu": O("kesu", Math.Min(9, Math.Max(0, m.rensa - 1)) * 2 + e.iro, .8f, X); foreach (var a in m.kie) { float x = GX(a.x + .5f), y = GY(a.y + .5f); int col = a.k == 3 ? 0xffffff : IRO[a.iro]; for (int i = 0; i < 4; i++) tb.Kirari(x, y, E.C(col), 5, 46); tb.Hikari(x, y, .5f, IRO2[a.iro], .5f); if (a.k == 2 && men.nusi == 0) hk.Add(new Hk { x0 = x, y0 = y, x1 = sx + M.R(-20, 20), y1 = sy + 2, tome = .55f + M.R() * .2f, iro = a.iro }); } Tobu(X, Y, "+" + e.n, 0); break;
                    case "rensa": renN = e.n; renT = 0; O("rensa", Math.Min(8, e.n), .8f); if (e.n == 3) Iu("れんさ、つながりました！"); if (e.n >= 4) Iu("わぁ……！　きれい……！"); break;
                    case "siorensa": Tobu(cx, by + c * 5.4f, "潮れんさ！　×2", 1); O("rensa", 2, .7f); break; case "kage": O("kage", 0, .5f, X); teT = 0; if (men.no == 1 && m.kage == m.kageMoto - e.n) Iu("……息を、してる。"); if (m.kage == 1 && men.nusi == 0) Iu("あと、ひとつ……！"); break;
                    case "mantaok": O("mantaok", 0, .8f); Iu("マンタさんが、いけるって！"); break; case "manta": mnT = 0; mnY = (int)e.y; O("manta", 0, .9f); Iu("マンタさん、おねがい！"); break;
                    case "sio": sioT = 0; O("sio", e.iro, .9f); break; case "nerai": O("nerai", 0, .5f, X); break; case "suu": O("suu", 0, .8f, X); hk.Add(new Hk { x0 = X, y0 = Y, x1 = men.nusi > 0 ? cx : X + 30, y1 = men.nusi > 0 ? GY(15) : by - 30, tome = .6f, iro = 3 }); if (suuF++ == 0) Iu("光の 色が……！"); break;
                    case "hanatu": O("nerai", -3, .7f, X); hk.Add(new Hk { x0 = cx, y0 = GY(15), x1 = X, y1 = Y, tome = .45f, iro = 3 }); break; case "utu": O("utu", 0, .9f); tb.Hibana(cx, GY(14), 12); fuT = 0; break;
                    case "hajike": for (int i = 0; i < 6; i++) tb.Kirari(X, Y, E.C(0xffe8ff), 8, 70); break;
                    case "kati": kati = true; Dn(D.Owari); O("owari"); app.pg.Kyoku("", 9); break; case "make": kati = false; Dn(D.Owari); O("make"); app.pg.Kyoku("", 9); break;
                }
            }
            m.koto.Clear();
        }
        static readonly int[] IRO = { 0xff9484, 0x7cd0ff, 0xffe670, 0xe49cff }, IRO2 = { 0xc03850, 0x2878c8, 0xa88020, 0x7830a0 };

        // ---- 休みと結果 ----
        void Yasumi() { moto = dan; dan = D.Yasumi; er = new Erabu().Add("tuduke", "つづける").Add("nao", "はじめから").Add("oto", "音", () => app.Otoji()).Add("men", "面を えらぶ").Add("dai", "題の画面へ"); if (app.oya) er.Add("oya", "マップへ もどる"); O("osu"); app.pg.Yobu("yasumi 1"); nazo = false; osK = -1; }
        void YasumiSusumu(float dt, ref Te q) { er.Tate(cx, E.VH * .5f - er.b.Count * 16 + 12, 176, 26, 6); if (q.yasumi || q.modoru) { dan = moto; app.pg.Yobu("yasumi 0"); return; } var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r != "oto") app.pg.Yobu("yasumi 0"); if (r == "tuduke") dan = moto; else if (r == "nao") app.Mou(this, yuru); else if (r == "oto") app.Oto(); else if (r == "men") app.MenErabi(); else if (r == "dai") app.Dai(); else app.Chizu(); }
        int hosi, hosiN; float[] hT = { 9, 9, 9 }; bool sin; float tenM;
        void KekkaHajime() { hosi = kati ? m.Hosi() : 0; if (yuru) hosi = Math.Min(hosi, 1); hosiN = 0; sin = app.Kekka(this, hosi); er = new Erabu(); if (men.no == 11) er.Add("mou", "もう一度").Add("dai", "題の画面へ"); else if (hosi > 0) er.Add("tugi", "つぎへ").Add("mou", "もう一度"); else { er.Add("mou", "もう一度"); if (app.Make(men.no) >= 2) er.Add("yuru", "ゆっくり あそぶ"); else er.Add("men", "面を えらぶ"); } if (hosi > 0) O("kati"); }
        void KekkaSusumu(float dt, ref Te q)
        {
            tenM = M.Lerp(0, m.ten, M.C1((dT - .3f) / .7f)); if (dT > .3f && dT < 1 && (int)(dT * 16) != (int)((dT - dt) * 16)) O("kazu", dT * 8, .3f); for (int i = 0; i < 3; i++) hT[i] += dt; if (hosiN < hosi && dT > 1.1f + hosiN * .32f) { hT[hosiN] = 0; O("hosi", hosiN * 4, .9f); hosiN++; } float x, y, w, h; Ban_(out x, out y, out w, out h); er.Yoko(cx, y + h - 40, tate ? 132 : 136, 28, 10); if (dT < .8f) return; var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r == "tugi") app.Tugi(this); else if (r == "mou") app.Mou(this, yuru); else if (r == "yuru") app.Mou(this, true); else if (r == "men") app.MenErabi(); else app.Dai();
        }
        void Ban_(out float x, out float y, out float w, out float h) { w = Math.Min(330, E.VW - 16); h = 208; x = M.Floor(cx - w * .5f); y = M.Floor(E.VH * .5f - h * .5f + 14); }
    }
}

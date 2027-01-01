// 戦いの画面：操作、札えらび、結びの見せ場、勝ち負け
using System;
using System.Collections.Generic;

namespace Waka
{
    public sealed partial class Tatakai : Bamen
    {
        public const int HAJIME = 0, ASOBU = 1, FUDA = 2, MUSUBI = 3, KATI = 4, MAKE = 5, YASUMI = 6; public readonly int no; public readonly Ikusa k; public int dan = HAJIME; float danT, tome, yure, kiruT = 9, utaT = 9, kuT = 9, okuT = 9, nusiT = 9, todoT = 9; int kuU, kuN, musU, okuN, nusiN, bot = -1; Bot bt; Fuda[] fuda; int fima, hiki = 3; Erabu er; readonly Tubu tb = new Tubu(); readonly string moto; public int hosi; bool sin; float batu, hiT; int oto0;
        struct Kz { public float x, y, t; public int n; public bool dai; } readonly Kz[] kz = new Kz[70]; int kzi; struct Sz { public Sp s; public float x, y, t; public bool flip; } readonly List<Sz> sz = new List<Sz>(64); readonly List<Kz> don = new List<Kz>(); string sasa; float sasaT = 9; readonly List<string> sasaL = new List<string>();
        /// <summary>no = 0〜2 の幕、3 = 終わりのない夜。moto = 持ちこす育ち</summary>
        public Tatakai(int no, int mutu, string moto, uint seed) { this.no = no; this.moto = moto; k = new Ikusa(no == 3 ? 1 : no, mutu, seed, no == 3); if (!string.IsNullOrEmpty(moto)) k.Ireru(moto); else k.mati = 1; k.VW = E.VW; k.VH = E.VH; }
        public override void Kawaru(float w0, float h0) { k.VW = E.VW; k.VH = E.VH; if (er != null) Narabe(); }
        public override void Hajime() { app.pg.Kyoku(no == 3 ? "maku1" : "maku" + no, 0); O("maku2"); }
        void O(string na, float p = 0, float v = 1, float w = 0, float at = 0) { app.pg.Oto(na, p, v, w, at); } float SX(float x) { return x - ox; } float SY(float y) { return y - oy; } float ox, oy;
        /// <summary>自動で遊ぶ（確かめ用と、題の見本）。-1 で、やめる</summary>
        public void Makaseru(int u) { if (u < 0) { bt = null; bot = -1; } else if (bt == null) { bot = u; bt = new Bot(u); } }
        void Dan(int d) { dan = d; danT = 0; er = null; if (d == YASUMI) { er = new Erabu().Add("tuduke", "つづける").Add("oto", "音", () => app.Otoji()).Add("mou", no == 3 ? "はじめから" : "この幕を はじめから").Add("dai", "題へ もどる"); if (app.oya) er.Add("oya", "マップへ もどる"); } else if (d == MAKE) { er = new Erabu().Add("mou", "もう いちど"); if (k.mutu > 0 && no < 3) er.Add("yuru", "やさしくして いどむ"); er.Add("dai", "題へ もどる"); } else if (d == KATI) er = new Erabu().Add("tugi", "つぎへ"); if (er != null) Narabe(); }
        void Narabe() { float c = E.VW * .5f; if (dan == YASUMI) er.Tate(c, E.VH * .5f - 26, 190, 26, 6); else if (dan == MAKE) er.Tate(c, E.VH * .5f + 50, 200, 28, 8); else er.Tate(c, E.VH * .5f + 112, 150, 28, 8); }
        static float F0(float x) { return x < 0 ? 0 : x; }

        public override void Susumu(float dt, ref Te te)
        {
            t += dt; danT += dt; kiruT += dt; utaT += dt; kuT += dt; okuT += dt; nusiT += dt; todoT += dt; sasaT += dt; yure = Math.Max(0, yure - dt * 14); k.VW = E.VW; k.VH = E.VH; Sasayaku();
            switch (dan)
            {
                case HAJIME: if (danT > 2.1f || danT > .5f && (te.osu || te.kettei)) { if (k.mati > 0) Hiku(); else Dan(ASOBU); } tb.Susumu(dt); return;
                case FUDA: tb.Susumu(dt * .2f); Erabi(dt, ref te); return;
                case MUSUBI: tb.Susumu(dt * .5f); if (danT > 3.6f || danT > 1f && (te.osu || te.kettei)) { Dan(ASOBU); k.muteki = Math.Max(k.muteki, 1); } return;
                case YASUMI: { if (te.yasumi || te.modoru) { Dan(ASOBU); return; } var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; if (r == "tuduke") Dan(ASOBU); else if (r == "oto") app.Oto(); else if (r == "mou") app.Mou(this, k.mutu); else if (r == "dai") app.Dai(); else app.Chizu(); return; }
                case MAKE: tb.Susumu(dt * .4f); if (danT < 1.6f) { if (danT < .9f) k.Susumu(dt * .25f, new Te2()); Koto(); return; } { var r = er.Susumu(dt, ref te, app.pg); if (r == "mou") app.Mou(this, k.mutu); else if (r == "yuru") app.Mou(this, k.mutu - 1); else if (r == "dai") app.Dai(); return; }
                case KATI: tb.Susumu(dt); k.Susumu(dt, new Te2()); k.ev.Clear(); if (danT < .8f) return; { var r = er.Susumu(dt, ref te, app.pg); if (r != null) app.Tugi(this); return; }
            }
            if (te.yasumi || te.modoru || te.osu && te.x > E.VW - 30 && te.y < 34) { O("osu"); Dan(YASUMI); return; } if (tome > 0) { tome -= dt; tb.Susumu(dt * .3f); return; }
            var q = new Te2 { x = te.jx, y = te.jy, kawasu = te.kettei || te.migi, ryu = te.doro || te.kaeru }; if (te.osu && te.yubi) { if (Naka(te, KBX, KBY)) q.kawasu = true; if (Naka(te, RBX, RBY)) q.ryu = true; } if (te.osu && !te.yubi && Naka(te, RBX, RBY)) q.ryu = true; if (bt != null) q = bt.Omou(k, dt); k.Susumu(dt, q); tb.Susumu(dt); Koto(); for (int i = 0; i < sz.Count; i++) { var z = sz[i]; z.t += dt; sz[i] = z; if (z.t > .42f) sz.RemoveAt(i--); } for (int i = 0; i < kz.Length; i++) kz[i].t += dt; for (int i = 0; i < don.Count; i++) { var z = don[i]; z.t += dt; don[i] = z; if (z.t > .4f) don.RemoveAt(i--); }
            int dn = k.nusi != null ? 3 : k.t < 40 ? 0 : k.t < 100 ? 1 : 2; if (no == 3) dn = k.nusi != null ? 3 : 2; if (dn != oto0) { oto0 = dn; app.pg.Kyoku("", dn == 0 ? 0 : dn); }
            if (k.maketa) { Dan(MAKE); app.pg.Kyoku("", 9); if (no == 3) app.Kekka(this, 0); return; } if (k.katta && k.kattaT > 2.2f) { int h = 1 + (k.itaku <= 12 ? 1 : 0) + (k.hp >= k.hpm * .5f ? 1 : 0); hosi = h; sin = app.Kekka(this, h); Dan(KATI); app.pg.Kyoku("kati", 0); return; } if (k.mati > 0 && !k.katta && k.ryuT < 0 && k.t > .2f) Hiku();
        }
        float KBX { get { return E.VW - 40; } } float KBY { get { return E.VH - 46; } } float RBX { get { return E.VW - 40 - (Hama.Tate ? 0 : 62); } } float RBY { get { return E.VH - 46 - (Hama.Tate ? 66 : 0); } } static bool Naka(Te te, float x, float y) { float a = te.x - x, b = te.y - y; return a * a + b * b < 32 * 32; }

        // ---- 札 ----
        void Hiku() { fuda = k.Hiku(); if (k.Uta_() == 0) { var l = new List<Fuda>(); foreach (var f in new[] { Uta.TATUTA, Uta.SAKURA, Uta.TUKI, Uta.TAKI, Uta.SIKA }) l.Add(new Fuda { no = f }); while (l.Count > 3) l.RemoveAt(M.Ri(l.Count)); fuda = l.ToArray(); } fima = fuda.Length / 2; Dan(FUDA); O("fuda"); }
        void Hiroi(int i, out float x, out float y, out float w, out float h) { int n = fuda.Length; w = Math.Min(172, M.Floor((E.VW - 20 - (n - 1) * 8) / Math.Max(3, n))); h = 250; x = M.Floor((E.VW - n * w - (n - 1) * 8) * .5f + i * (w + 8)); y = M.Floor(Hama.Tate ? (E.VH - h) * .5f - 20 : (E.VH - h) * .5f + 6); }
        void Erabi(float dt, ref Te te)
        {
            if (bt != null) { if (danT > .9f) Toru(bt.Erabu(k, fuda)); return; } int o = fima, n = fuda.Length; if (te.hidariOsu) fima = (fima + n - 1) % n; if (te.migiOsu) fima = (fima + 1) % n; float x, y, w, h; bool on = false; for (int i = 0; i < n; i++) { Hiroi(i, out x, out y, out w, out h); if (te.x >= x && te.x < x + w && te.y >= y && te.y < y + h) { if (te.ugoku || te.osu) fima = i; on = true; } } if (o != fima) O("erabu", fima, .7f); if (danT < .45f) return;
            Hiroi(0, out x, out y, out w, out h); if (hiki > 0 && fuda[0].k < 3 && k.Uta_() > 0 && (te.kaeru || te.osu && Math.Abs(te.x - E.VW * .5f) < 80 && te.y > y + h + 2 && te.y < y + h + 36)) { hiki--; fuda = k.Hiku(); fima = Math.Min(fima, fuda.Length - 1); danT = 0; O("fuda"); return; } if (te.kettei || on && te.osu) Toru(fima);
        }
        void Toru(int i)
        {
            var f = fuda[i]; k.Toru(f); O("toru", f.k == 0 ? k.uta[f.no] : 2); if (f.k == 0) { kuU = f.no; kuN = k.uta[f.no] - 1; kuT = 0; if (kuN == 4) { musU = f.no; k.ev.Clear(); Dan(MUSUBI); O("musubi"); app.Oboe(f.no); tb.Hajike(E.VW * .5f, E.VH * .5f, 30, 190); return; } } else if (f.k == 2) { okuN = f.no; okuT = 0; O("honka"); app.Oboe(8 + f.no); } if (k.mati > 0) Hiku(); else Dan(ASOBU);
        }

        // ---- 千鶴のささやき（はじめての時の手びき） ----
        void Iu(string s) { sasaL.Add(s); } void Sasayaku() { if (sasaT > 5.2f && sasaL.Count > 0 && dan == ASOBU) { sasa = sasaL[0]; sasaL.RemoveAt(0); sasaT = 0; O("moji", 2, .8f); } }
        int te0; void Tebiki() { if (no != 0) { if (te0 == 0 && k.t > 2) { te0 = 1; if (no == 1) Iu("潮が 引いて、浜が 広く なったわ。"); else if (no == 2) Iu("……夜明けまで、あと すこし。"); } return; } if (te0 == 0 && k.t > 1) { te0 = 1; Iu(app.yubi ? "指で なぞって、歩いて。歌は ひとりでに 出るわ。" : "歩くだけで いいの。歌は ひとりでに 出るわ。"); } else if (te0 == 1 && k.t > 11) { te0 = 2; Iu("光る 字は、影が こぼした 言の葉。ひろって あげて。"); } else if (te0 == 2 && k.t > 26) { te0 = 3; Iu("海に 月が うつる 所で、龍の 気が たまるわよ。"); } else if (te0 == 3 && k.ryu >= 100) { te0 = 4; Iu(app.yubi ? "龍の 気が 満ちたわ。右下の 紫の 札よ。" : "龍の 気が 満ちたわ。E キーよ。"); } }

        // ---- 起きた事を、音と絵に ----
        void Koto()
        {
            Tebiki(); int hit = 0, tao = 0, hir = 0; foreach (var e in k.ev)
            {
                float x = SX(e.x), y = SY(e.y), w = M.Clamp((x / E.VW - .5f) * 1.4f, -.8f, .8f); switch (e.na)
                {
                    case "hit": if (hit++ < 7) { kz[kzi] = new Kz { x = e.x, y = e.y, n = (int)e.v, dai = e.n == 1 }; kzi = (kzi + 1) % kz.Length; } break;
                    case "taosu": case "kieru": if (tao++ < 26) { sz.Add(new Sz { s = E.Get("e" + (int)e.v + "_0"), x = e.x, y = e.y }); if (M.R() < .5f) tb.Kirari(e.x, e.y - 8, E.C(0x7cc8ff), 6, 40); } break;
                    case "hirou": hir++; break; case "dango": O("dango"); tb.Hajike(e.x, e.y - 20, 8, 60); break; case "suzu": O("suzu"); tb.Wa(e.x, e.y - 20, E.C(0xffe68c), .4f); break; case "fukuro2": O("fukuro"); tb.Hajike(e.x, e.y - 20, 16, 110); break; case "fukuro": if (!fuk && no == 0) { fuk = true; Iu("歌袋が にげてきたわ。つかまえて。"); } O("suzu", 5, .6f, w); break;
                    case "lv": O("lv"); tb.Wa(e.x, e.y - 18, E.C(0xffe68c), .4f); tb.Hikari(e.x, e.y, 1.4f, 0xc09040, .5f); break; case "ken": kiruT = 0; O("ken", 0, .6f, w); break; case "kawasu": O("kawasu"); for (int i = 0; i < 6; i++) tb.Hana(e.x + M.R(-8, 8), e.y - M.R(0, 30), 50); break;
                    case "uta": utaT = 0; O("u_" + Uta.ZEN[e.n].id, 0, .55f, w); break; case "kake": tb.Wa(e.x, e.y - 20, E.C(0xd4a0fc), .35f); break; case "deau": O("sizuku", 0, .5f, w); for (int i = 0; i < 4; i++) tb.Sibuki(e.x, e.y, 2); break; case "todome": todoT = 0; O("todome"); break; case "okugi": O("okugi", e.n, .8f); okuN = e.n; break; case "ouse": O("don", 5, .6f); tb.Wa(e.x, e.y, E.C(0xa4dcfc), .4f); yure = Math.Max(yure, 2); break; case "tukiotiru": O("kirara", 0, .35f, w); break;
                    case "ryu": O("ryu"); yure = 4; break; case "ryuhit": O("don", e.n * 2, .7f); yure = 5; tb.Hikari(e.x, e.y, 3, 0x8040c0, .25f); break;
                    case "itai": O("itai"); yure = 5; batu = .3f; tb.Hibana(e.x, e.y - 20, 6); break; case "make": O("make"); tome = .25f; break; case "retu": O("retu", 0, .7f); if (no == 0 && k.t < 60) Iu("五・七・五……。影まで、句の 形で 来るのね。"); break;
                    case "nusi": nusiT = 0; nusiN = e.n; O("nusi", -e.n * 2); yure = 6; app.pg.Kyoku("nusi", 0); oto0 = 3; break; case "nusitaosu": O("nusitaosu"); tome = .5f; yure = 9; for (int i = 0; i < 40; i++) tb.Kirari(e.x + M.R(-40, 40), e.y - M.R(0, 70), E.C(0xa8e0ff), 4, 90); tb.Hikari(e.x, e.y - 30, 4, 0x80c0ff, 1.2f); if (no == 3) { app.pg.Kyoku("maku1", 2); oto0 = 2; } break;
                    case "kamae": O("kamae", e.n, .6f, w); break; case "don": O("don", 0, .9f, w); yure = Math.Max(yure, 4); don.Add(new Kz { x = e.x, y = e.y, n = (int)e.v }); break; case "hane": O("hane", 0, .5f, w); don.Add(new Kz { x = e.x, y = e.y, n = (int)e.v }); break; case "kiru": O("ken", 4, .7f, w); don.Add(new Kz { x = e.x, y = e.y, n = (int)e.v }); break; case "haku": O("haku", 0, .8f, w); break; case "habataku": O("kawasu", -5, .8f, w); break; case "kieta": O("kawasu", -8, .7f, w); tb.Kemuri(e.x, e.y - 14); break; case "issen": O("ken", -3, 1, w); yure = Math.Max(yure, 2); don.Add(new Kz { x = e.x, y = e.y, n = -e.n, t = 0, dai = false }); issA = e.v; break; case "ku": O("ku", e.n, .8f, w); break; case "dan": O("dan", 0, .3f, w); break;
                }
            }
            k.ev.Clear(); batu -= 1 / 60f; if (hit > 0 && t - hiT > .05f) { hiT = t; O("hit", M.R(-2, 2), M.Clamp(.25f + hit * .03f, 0, .6f)); } if (tao > 0) O("taosu", Math.Min(12, k.ren * .15f) + M.R(-1, 1), M.Clamp(.3f + tao * .05f, 0, .7f)); if (hir > 0) { hirN = t - hirT < .5f ? Math.Min(14, hirN + 1) : 0; hirT = t; O("hirou", hirN, .45f); }
        }
        bool fuk; float issA, hirT; int hirN;
    }
}

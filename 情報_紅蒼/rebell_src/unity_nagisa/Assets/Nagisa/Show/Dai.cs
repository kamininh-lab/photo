// 遊ぶ画面。四つの光の皿、落ちてくる物、ひまりとレオナ、海へ帰る子ガメ
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public sealed partial class Dai : Bamen
    {
        public readonly Men men; public readonly Shoubu g; public readonly bool tasuke; public bool mihonAsobi; readonly bool nidome;
        readonly Hama hm = new Hama(); readonly Simai h = new Simai(true), l = new Simai(false); readonly Tubu tb = new Tubu(); Bot bot; Erabu er;
        enum D { Hajime, Asobu, Kati, Make, Kekka, Yasumi } D dan = D.Hajime, moto; float dT; public int DanNow { get { return (int)dan; } }
        public Dai(Men m, bool tasuke = false, bool nidome = false) { men = m; this.tasuke = tasuke; this.nidome = nidome; g = new Shoubu(m, tasuke, m.asa || nidome ? 1 + M.Ri(99999) : 0); }

        // ---- 置き場所 ----
        bool tate; float cx, py, sp, fy; const float DAN = 24; Sp[] mo;
        float X(int c) { return cx + (c - 1.5f) * sp; } float Y(float d) { return py - 11 - d * DAN; } float GY { get { return fy + 7; } }
        void Oku()
        {
            tate = E.VW <= E.VH; cx = M.Floor(E.VW * .5f); sp = tate ? Math.Min(72, M.Floor((E.VW - 50) / 4.6f)) : 48; py = tate ? E.VH - 196 : E.VH - 94 - (E.VH > 400 ? 20 : 0); fy = py + 77; for (int c = 0; c < 4; c++) kx[c] = X(c); h.x = X(0) + sp * .5f; l.x = X(2) + sp * .5f; h.y = l.y = fy; hm.ageru = tate ? 90 : 0;
        }
        public override void Kawaru(float w0, float h0) { Oku(); Botan1(); ox.Clear(); hm.ko.Clear(); tam.Clear(); oti.Clear(); }

        public override void Hajime()
        {
            app.pg.Kyoku(men.tuki ? "junsi" : men.asa ? "asa" : men.no <= 3 ? "hama1" : men.no <= 6 ? "hama2" : "hama3", 0); mo = new Sp[9]; for (int i = 1; i <= 8; i++) mo[i] = E.Get("m" + i); Oku(); l.flip = true; h.Fudan("matu"); l.Fudan("matu"); hm.tuita = k => { miseru = Math.Min(g.kame, miseru + 1); kazT = 0; app.pg.Oto("kame", miseru % 12, .5f, -.4f, 0); }; hm.umi = .05f; if (mihonAsobi) bot = new Bot(.30f, .03f, 9); dT = 0; if (men.tuki) junX = 0;
        }

        // ---- 見た目の動き ----
        readonly float[] kx = new float[4], ky = new float[4], tuT = { 9, 9, 9, 9 }, iroT = new float[4]; readonly Dictionary<int, float> ox = new Dictionary<int, float>(); float sioY, sioT = 9, kiT = 9, kazT = 9, hakuT = 9, obiT = 9, junX, junV, akT = 9, sgT, haT; bool obiL; int miseru; string koe; float koeT = 9; string hito; float hitoT = 9; bool hitoL;
        struct Hod { public int c, k; public float y, okure; } readonly List<Hod> oti = new List<Hod>();
        sealed class Tam { public int c, m, z; public float y, t; public List<int> l; public bool dan1, dan2, dan3, dan4; public float T0 { get { return .10f + l.Count * .05f; } } } readonly List<Tam> tam = new List<Tam>();
        void Koe(string k) { koe = k; koeT = 0; } void Hito(bool leo, string s) { hito = s; hitoL = leo; hitoT = 0; } void O(string n, float p = 0, float v = 1, int c = -1, float at = 0) { app.pg.Oto(n, p, v, c < 0 ? 0 : (c - 1.5f) * .3f, at); }

        void KotoYomu()
        {
            foreach (var k in g.koto) switch (k.n)
                {
                    case N.Oku: O("dasu", 0, .25f); break;
                    case N.Tuku: tuT[k.c] = 0; if (k.kind == Mono.KANE) { O("kane", 0, .8f, k.c); tb.Hibana(X(k.c), Y(k.y) + 10, 6); } else if (k.kind == Mono.SITA) { O("sita", 0, .9f, k.c); iroT[k.c] = 1; } else O("tuku", Math.Min(8, k.y), .7f, k.c); break;
                    case N.Kesu: tb.Hajike(X(k.c), Y(k.y), k.kind); tuT[k.c] = 0; O("kesu", Math.Min(12, g.renzoku - 1), 1, k.c); if (men.aite == 0) { miseru = g.kumi; kazT = 0; } if (g.renzoku >= 3) Koe("" + g.renzoku); break;
                    case N.Tamago: tam.Add(new Tam { c = k.c, m = k.a, z = k.b, y = k.y, l = k.l }); O("toji", k.l.Count, 1, k.c); break;
                    case N.Wareru: tb.Kara(X(k.c), Y(k.y), 9); O("wareru", 0, .8f, k.c); if (!wareta) { wareta = true; Hito(false, "下の殻が、ありません……"); } break;
                    case N.Irekae: { float a = kx[k.c]; kx[k.c] = kx[k.c + 1]; kx[k.c + 1] = a; ky[k.c] = -5; ky[k.c + 1] = 4; O("irekae", k.c, .6f, k.c); if (k.c != 2) h.Do("irekae", .24f); if (k.c != 0) l.Do("irekae", .24f); if (k.c == 1) h.hop = l.hop = .7f; kazoe++; break; }
                    case N.Sio: sioY = DAN; sioT = 0; O("sio", 0, .8f); for (int c = 0; c < 4; c++) tb.Sibuki(X(c), py, 6); break;
                    case N.SioMae: O("siomae", 0, .6f); if (!sioSita) { sioSita = true; Koe("k_sio"); } break;
                    case N.Aka: akT = 0; O("aka", 0, .7f, k.c); if (!akaSita) { akaSita = true; Koe("k_aka"); Hito(true, "照らされた 列は、中身が 見えないわ"); } break;
                    case N.AkaYabure: akT = 9; O("akaware", 0, .9f, k.c); tb.Hibana(X(k.c), Y(4), 16); junV += 120; break;
                    case N.Satuei: obiT = 0; obiL = false; h.Do("utu", 1.1f); O("obi"); O("shutter", 0, 1, -1, .42f); break;
                    case N.SatueiOwari: O("owari", 0, .6f); break;
                    case N.Kekkai: obiT = 0; obiL = true; l.Do("kekkai", 1.1f); O("obi", 3); O("kekkai", 0, 1, -1, .36f); for (int i = 0; i < k.l.Count; i++) if (k.l[i] != Mono.SITA) oti.Add(new Hod { c = k.c, k = k.l[i], y = k.a + k.l.Count - 1 - i, okure = .62f + i * .05f }); break;
                    case N.Saigo: sgT = .01f; Koe("k_saigo"); app.pg.Kyoku("saigo", 0); O("saigo"); h.Do("ketui", 0); l.Do("ketui", 0); Hito(false, "レオナ。"); break;
                    case N.Kati: break;
                    case N.Make: O("kuzure"); haT = .5f; tb.Kemuri(X(k.c), Y(8)); h.Fudan("makeru"); l.Fudan("makeru"); h.Do("makeru", 0); l.Do("makeru", 0); app.pg.Kyoku("", 0); break;
                }
            g.koto.Clear();
        }
        bool wareta, sioSita, akaSita; int kazoe;

        // ---- 操作 ----
        float osX, osY, osT = -1; bool ikiOK; struct Bt { public float x, y, w, h; public bool In(Te t) { return t.x >= x && t.x < x + w && t.y >= y && t.y < y + h; } } Bt bS, bK, bP;
        void Botan1() { if (tate) { float w = M.Floor((E.VW - 30) * .5f), y = Math.Min(E.VH - 66, fy + 22); bS = new Bt { x = 10, y = y, w = w, h = 38 }; bK = new Bt { x = E.VW - 10 - w, y = y, w = w, h = 38 }; } else { bS = new Bt { x = E.VW - 142, y = E.VH - 84, w = 132, h = 30 }; bK = new Bt { x = E.VW - 142, y = E.VH - 50, w = 132, h = 30 }; } bP = new Bt { x = E.VW - 34, y = 4, w = 30, h = 26 }; }
        void Sousa(float dt, ref Te te)
        {
            if (bot != null) { Bot.Suru(g, bot.Miru(g, dt)); return; }
            if (te.hidariOsu) g.Irekae(0); if (te.sitaOsu) g.Irekae(1); if (te.migiOsu) g.Irekae(2); if (te.kettei || te.migi) Isogu(); if (te.kaeru) Satu(); if (te.doro) Kek();
            if (te.osu && osT >= 0) { Gap(osX); osT = -1; }
            if (te.osu) { if (bS.In(te) && men.hima) { Satu(); return; } if (bK.In(te) && men.reo) { Kek(); return; } if (te.y > fy - 70 && te.y < fy + 6 && g.Tukaeru && (men.hima || men.reo)) { if (M.Abs(te.x - h.x) < 20 && men.hima) { Satu(); return; } if (M.Abs(te.x - l.x) < 20 && men.reo) { Kek(); return; } } if (te.y < 34 || M.Abs(te.x - cx) > sp * 2 + 40) return; osX = te.x; osY = te.y; osT = 0; if (!te.yubi) { Gap(osX); osT = -1; } return; }
            // 指：すぐ下へすべらせたら急ぐ、そうでなければ入れかえ
            if (osT >= 0) { osT += dt; if (te.y < 9000 && te.y - osY > 14) { Isogu(); osT = -1; } else if (te.hanasu || osT > .075f) { Gap(osX); osT = -1; } }
        }
        void Gap(float x) { g.Irekae(x < X(1) ? 0 : x < X(2) ? 1 : 2); } void Isogu() { if (g.oti.Count > 0 && !g.isogu && !g.saigo) { g.isogu = true; O("isogu", 0, .4f); } } void Satu() { if (!g.Satuei()) O("dame", 0, .5f); } void Kek() { if (!g.Kekkai()) O("dame", 0, .5f); }
        public bool Makaseru(int n) { if (bot == null) bot = new Bot(n == 1 ? .5f : .22f, n == 1 ? .15f : .02f, 7); return true; } public void Jibun() { bot = null; }

        // ---- 1 こま ----
        void Dn(D d) { dan = d; dT = 0; }
        public override void Susumu(float dt, ref Te te)
        {
            t += dt; dT += dt; Botan1(); if (dan == D.Yasumi) { YasumiSusumu(dt, ref te); return; } hm.Susumu(dt); tb.Susumu(dt); h.Susumu(dt); l.Susumu(dt); Ugoku(dt);
            if (mihonAsobi && (te.osu || te.kettei || te.modoru || te.yasumi || dT > 26 && dan == D.Asobu)) { app.Dai(); return; } bool tome = te.yasumi || te.modoru || te.osu && bP.In(te);
            switch (dan)
            {
                case D.Hajime: if (dT - dt <= .25f && dT > .25f) { Koe("k_hajime"); O("hajime"); } if (dT > (nidome ? 1.0f : 1.9f) || (te.osu || te.kettei) && dT > .5f) { Dn(D.Asobu); if (te.osu || te.kettei) te.osu = te.kettei = false; } break;
                case D.Asobu:
                    if (tome) { Yasumi(); return; } if (obiT > .75f) { Sousa(dt, ref te); g.Susumu(dt); } KotoYomu(); int d = men.asa ? Math.Min(3, g.kame / 12) : Math.Min(3, g.Mato * 4 / Math.Max(1, men.mato)); if (d != kdan && !g.saigo) { kdan = d; app.pg.Kyoku(men.tuki ? "junsi" : men.asa ? "asa" : men.no <= 3 ? "hama1" : men.no <= 6 ? "hama2" : "hama3", d); }
                    if (g.kati && tam.Count == 0) { Dn(D.Kati); } else if (g.make) Dn(D.Make); break;
                case D.Kati: KatiSusumu(dt); break; case D.Make: if (dT > 1.5f) Kekka(false); break; case D.Kekka: KekkaSusumu(dt, ref te); break;
            }
        }
        int kdan;
        void Ugoku(float dt)
        {
            for (int c = 0; c < 4; c++) { kx[c] = M.Tikaku(kx[c], X(c), 24, dt); ky[c] = M.Tikaku(ky[c], 0, 16, dt); tuT[c] += dt; iroT[c] = Math.Max(0, iroT[c] - dt * 1.6f); } foreach (var o in g.oti) { float x; if (!ox.TryGetValue(o.id, out x)) x = X(o.c); ox[o.id] = M.Tikaku(x, X(o.c), 24, dt); } if (ox.Count > 40) ox.Clear();
            sioY = M.Tikaku(sioY, 0, 9, dt); sioT += dt; kiT += dt; kazT += dt; hakuT += dt; obiT += dt; akT += dt; koeT += dt; hitoT += dt; haT = Math.Max(0, haT - dt); if (sgT > 0) { float m = sgT; sgT += dt; if (m < 1.1f && sgT >= 1.1f) Hito(true, "ええ。まん中は、ふたりで。"); }
            hm.umi = M.Tikaku(hm.umi, men.asa ? M.C1(g.kame / 60f) : men.aite == 0 ? .1f + .2f * g.Mato / men.mato : .1f + .9f * M.C1(g.kame / (float)men.mato), .8f, dt); if (men.asa) hm.asa = M.Tikaku(hm.asa, M.C1((g.kame - 30) / 90f), .5f, dt); if (!ikiOK && g.Tukaeru && (men.hima || men.reo)) { kiT = 0; O("iki", 0, .7f); if (!ikiSita) { ikiSita = true; Hito(!men.hima, "いきが、そろいました"); } } ikiOK = g.Tukaeru;
            // 探照灯の向き
            if (g.aka >= 0) { hm.toX = X(g.aka); hm.toY = Y(3); } else hm.toX = -1; if (men.tuki) { junV -= (junV + junX * 1.1f) * dt * 2.2f; junX += junV * dt; }
            for (int i = 0; i < oti.Count; i++) { var q = oti[i]; if ((q.okure -= dt) <= 0) { tb.Hajike(X(q.c), Y(q.y), q.k); O("hodoku", oti.Count, .7f, q.c); oti.RemoveAt(i--); } else oti[i] = q; }
            for (int i = 0; i < tam.Count; i++) if (TamaSusumu(tam[i], dt)) tam.RemoveAt(i--);
            if (obiT < .5f && obiT + dt >= .42f && hakuT > 1 && !obiL) hakuT = 0;
        }
        bool ikiSita;
        float JunX { get { return (tate ? E.VW - 76 : cx + 210) + junX; } } float JunY { get { return (tate ? 128 : 92) + M.Sin(t * 1.3f) * 5; } }
        /// <summary>卵ひとつの動き：殻がとじる → 卵になる → ひび → われて、子ガメがとび出す</summary>
        bool TamaSusumu(Tam q, float dt)
        {
            float m = q.t, T0 = q.T0; q.t += dt; float x = X(q.c), y = Y(q.y); for (int i = 0; i < q.l.Count; i++) { float a = .04f + i * .05f; if (m < a && q.t >= a) { tb.Hajike(x, Y(q.y + q.l.Count - i), q.l[q.l.Count - 1 - i], .7f); O("tutumu", i * 2, .6f, q.c); } }
            if (!q.dan1 && q.t >= T0) { q.dan1 = true; O("tamago", q.z, 1, q.c); tb.Wa(x, y, E.SIRO, .36f); tb.Hikari(x, y, 1.5f + q.z * .5f, 0xbfe4ff, .6f); for (int i = 0; i < 6 + q.z * 5; i++) tb.Kirari(x, y - 8, E.C(i % 2 == 0 ? 0xfff6c0 : 0xd4f0ff), 16 + q.z * 6, 40 + q.z * 20); if (q.z >= 2) Koe(q.z == 3 ? "k_tokudai" : "k_ookii"); if (men.tuki) { junV += 60 + q.z * 50; } }
            if (!q.dan2 && q.t >= T0 + .22f) { q.dan2 = true; O("hibi", 0, .7f, q.c); } if (!q.dan3 && q.t >= T0 + .36f) { q.dan3 = true; O("hibi", 3, .8f, q.c); }
            if (!q.dan4 && q.t >= T0 + .52f)
            {
                q.dan4 = true; O("umare", q.z, 1, q.c); float ty = y - 8 - q.z * 8; tb.Kara(x, ty, 8 + q.z * 5, 1 + q.z * .2f); tb.Hikari(x, ty, 1.8f + q.z * .6f, Iro.UMI, .7f); for (int i = 0; i < q.m; i++) { float gx = X(0) - sp * .5f - 26 - M.R(0, 34); hm.Umareru(x, ty, Math.Max(gx, hm.Kisi(GY) + 16), GY + M.R(-2, 5), i * .07f); } for (int i = 0; i < (q.m + 1) / 2; i++) hm.Aruku(tate ? E.VW - 30 + M.R(0, 20) : cx + 128 + M.R(0, 30), GY + M.R(0, 5), .8f + i * .45f); if (q.z >= 1) h.Do("te", .8f);
            }
            return q.t > T0 + 1.0f;
        }

        // ---- 終わりかた ----
        void KatiSusumu(float dt)
        {
            bool tk = men.tuki; if (dT - dt <= 0) { O("kati"); app.pg.Kyoku("", 0); Koe(men.aite == 0 ? "k_kati1" : "k_kati"); h.Fudan("matu"); l.Fudan("matu"); h.Do("te", 2.4f); l.Do(tk ? "ando" : "hirameki", 2.4f); h.hop = l.hop = 1; for (int c = 0; c < 4; c++) for (int i = 0; i < g.ban.H(c); i++) oti.Add(new Hod { c = c, k = g.ban.k[c][i], y = i, okure = .35f + i * .05f + c * .03f }); for (int c = 0; c < 4; c++) g.ban.k[c].Clear(); g.oti.Clear(); if (tk) { junV = 420; hm.tou = 0; } }
            if (M.R() < dt * 9) tb.Kirari(M.R(0, E.VW), M.R(20, E.VH * .7f), E.C(0xbfffe8), 0, 10); if (dT > (tk ? 3.4f : 2.3f)) { if (tk && !tasukeMi) { app.Kekka(this); app.Tugi(this); tasukeMi = true; } else if (!tk) Kekka(true); }
        }
        bool tasukeMi, ksKati; int hosiMi;
        void Kekka(bool kati)
        {
            if (mihonAsobi) { app.Dai(); tasukeMi = true; return; } ksKati = kati; hosiMi = 0; Dn(D.Kekka); er = new Erabu(); if (kati) { app.Kekka(this); er.Add("tugi", "つぎへ").Add("mou", "もう一度").Add("men", "面えらび"); } else if (men.asa) { app.Kekka(this); O("hosi", 2); er.Add("mou", "もう一度").Add("men", "おわる"); } else { app.sippai++; O("make"); er.Add("mou", "もう一度").Add("tasuke", "ゆっくり").Add("men", "面えらび"); if (app.sippai >= 2 && !tasuke) er.ima = 1; }
        }
        float KW { get { return tate ? E.VW - 24 : 330; } } float KH { get { return tate ? 260 : 206; } } float KX0 { get { return M.Floor((E.VW - KW) * .5f); } } float KY0 { get { return M.Floor((E.VH - KH) * .5f) - (tate ? 30 : 6); } }
        void KekkaSusumu(float dt, ref Te te)
        {
            if (ksKati) for (int i = 0; i < 3; i++) if (dT - dt <= .45f + i * .22f && dT > .45f + i * .22f && g.Hosi(i)) { O("hosi", hosiMi++ * 2); for (int q = 0; q < 8; q++) tb.Kirari(KX0 + KW * .5f + (i - 1) * 40, KY0 + 62, E.C(0xffe97c), 4, 60); }
            if (tate) er.Tate(cx, KY0 + KH - 92, 180, 25, 4); else er.Yoko(cx, KY0 + KH - 38, 98, 26, 7); if (dT < .6f) return; var r = er.Susumu(dt, ref te, app.pg); if (r == null) return; dT = -99; if (r == "tugi") app.Tugi(this); else if (r == "mou") app.Mou(this, tasuke && !ksKati); else if (r == "tasuke") app.Mou(this, true); else if (men.asa) app.Dai(); else app.MenErabi();
        }
        void Yasumi() { moto = dan; Dn(D.Yasumi); O("osu"); er = new Erabu().Add("tuduke", "つづける").Add("mou", "やりなおす").Add("oto", "音", () => app.Otoji()).Add("men", "面えらび"); if (app.oya) er.Add("oya", "マップへ もどる"); }
        void YasumiSusumu(float dt, ref Te te) { er.Tate(cx, E.VH * .5f - er.b.Count * 15 + 10, 170, 26, 5); var r = er.Susumu(dt, ref te, app.pg); if (te.yasumi || te.modoru) r = "tuduke"; if (r == null || dT < .1f) return; if (r == "tuduke") { dan = moto; osT = -1; } else if (r == "mou") app.Mou(this, tasuke); else if (r == "oto") app.Oto(); else if (r == "men") app.MenErabi(); else app.Chizu(); }
    }
}

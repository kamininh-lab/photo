// 遊ぶ画面。同じ道は二度通れない町を、一筆で走って、ぜんぶの戸口へ花を置く
using System;
using System.Collections.Generic;

namespace Todoke
{
    public sealed partial class Dai : Bamen
    {
        public readonly Men men; public readonly Ban b; readonly Mati mt; readonly Hina h = new Hina(false); readonly Tubu tb = new Tubu(); readonly bool nidome; public bool mihonAsobi;
        public enum D { Hajime, Asobu, Kati, Kekka, Yasumi } D dan = D.Hajime, moto; float dT; public int DanNow { get { return (int)dan; } }
        public Dai(Men m, bool nidome = false) { men = m; b = new Ban(m); mt = new Mati(m); this.nidome = nidome; }
        bool tate; float cx;

        // ---- 置き場所 ----
        void Oku() { tate = E.VW <= E.VH; cx = M.Floor(E.VW * .5f); mt.ox = M.Floor(cx - men.w * Mati.TW * .5f); float u = tate ? 128 : 46, s = tate ? E.VH - 104 : E.VH - 30; mt.oy = M.Floor(M.Clamp((u + s - men.h * Mati.TH) * .5f, tate ? 120 : 50, 999)); if (!tate && mt.oy + men.h * Mati.TH > E.VH - 24) mt.oy = E.VH - 24 - men.h * Mati.TH; Botan1(); }
        readonly Botan bP = new Botan { id = "yasumi" }, bM = new Botan { id = "modosu", ji = "もどす" }, bN = new Botan { id = "nao", ji = "はじめから" }, bT = new Botan { id = "te", ji = "手がかり" }; static void Ok(Botan q, float x, float y, float w, float hh) { q.x = x; q.y = y; q.w = w; q.h = hh; }
        void Botan1() { Ok(bP, E.VW - 36, 4, 32, 28); if (tate) { float w = M.Floor((E.VW - 32) / 3), y = E.VH - 58; Ok(bM, 8, y, w, 40); Ok(bN, 16 + w, y, w, 40); Ok(bT, 24 + w * 2, y, w, 40); } else { float x = E.VW - 110; Ok(bM, x, E.VH - 116, 102, 32); Ok(bN, x, E.VH - 78, 102, 32); Ok(bT, x, E.VH - 40, 102, 32); } }
        public override void Kawaru(float w0, float h0) { float x = mt.ox, y = mt.oy; Oku(); x = mt.ox - x; y = mt.oy - y; for (int i = 0; i < kake.Count; i++) { var a = kake[i]; a.x += x; a.x1 += x; a.y += y; a.y1 += y; kake[i] = a; } ato.Clear(); yubi = false; }
        public override void Hajime() { Oku(); app.pg.Kyoku(men.asa ? "asa" : men.no <= 4 ? "mati1" : men.no <= 8 ? "mati2" : men.no <= 11 ? "mati3" : "saigo", 0); h.hana = !men.asa; h.Fudan("matu"); mt.asa = men.asa ? 1 : 0; mt.sio = 1; }

        // ---- 見た目の動き ----
        float fx, fy, tx, ty, ut = 9, ud = .14f, koT = 9, bumpT = 9, msT = 99, mituT = 9, tiT; int bumpD, mitu, koM, sizuku; bool tobu, kuguru, modori, notta; string ms = ""; List<int> te; int teD, teModoru; readonly List<int> ato = new List<int>(); bool yubi;
        void O(string n, float p = 0, float v = 1, float at = 0) { app.pg.Oto(n, p, v, M.Clamp((h.x - cx) / (E.VW * .6f), -.8f, .8f), at); } void Iu(string s) { ms = s; msT = 0; }
        // 一歩ごとに鳴る、ふしの音（五つの音の、何番目か）
        static readonly int[] FUSI = { 5, 6, 7, 7, 8, 7, 6, 5, 4, 5, 6, 5, 3, 4, 5, 5, 7, 8, 10, 10, 8, 7, 8, 6, 5, 6, 7, 6, 5, 4, 3, 5, 5, 7, 8, 10, 11, 10, 8, 7, 8, 7, 6, 5, 4, 6, 5, 5 };
        static readonly string[] OSIE = { "", "いる所から なぞると 走る。同じ道は、二度 通れない", "まちがえたら、来た道を なぞって もどれる", "低い 石垣は、とびこえられる。何度でも", "", "見回りは、一歩 動くと、一歩 動く。桃色の 光が つぎの場所", "", "おなじ 光の 根は、つながっている", "", "潮は、三歩ごとに 満ち引きする。満ちたら 通れない", "", "", "", "" };

        void Ippo(int d)
        {
            int iri, saki, mae = b.ima; bool tb_; var k = b.Miru(d, out iri, out saki, out tb_); te = null; if (d == 1) h.flip = false; else if (d == 3) h.flip = true;
            if (k < Kekka.Susumu) { Dame(k, d, iri); return; } b.Aruku(d); fx = mt.CX(mae); fy = mt.AY(mae); tx = mt.CX(iri); ty = mt.AY(iri); tobu = tb_; kuguru = iri != saki; modori = false; notta = false; ut = 0; ud = tobu ? .24f : ato.Count > 2 ? .09f : .125f; sizuku = b.ho; h.Do(tobu ? "tobu" : "hasiru", 0); if (tobu) O("tobu", 0, .6f);
            O("aruku", FUSI[(b.ho - 1) % FUSI.Length], .8f); if (men.asa == false && Ban.Hiku(b.ho) != Ban.Hiku(b.ho - 1) && Sioari) O(Ban.Hiku(b.ho) ? "hiku" : "mitiru", 0, .5f);
        }
        void Dame(Kekka k, int d, int iri)
        {
            ato.Clear(); bumpT = 0; bumpD = d; if (k == Kekka.Dame) { O("dame", 0, .3f); return; }
            if (k == Kekka.Mitukaru) { mituT = 0; mitu++; O("mitu", 0, .8f); h.Do("makeru", .6f); Iu(mitu < 3 ? "見回りと、ぶつかる！" : "見回りの、つぎの場所を 見て"); return; }
            O("dame", 0, .6f); if (k == Kekka.Mada) { koT = 0; Iu("まだ、とどけていない 家が ある"); } else if (b.ato[iri] && iri != men.S || b.ato[iri]) Iu("花を 置いた 道は、もう 通れない"); else Iu("潮が 満ちている。引くのを 待とう");
        }
        bool Sioari { get { for (int i = 0; i < men.w * men.h; i++) if (men.Ji(i) == '~') return true; return false; } }
        void Modosu() { te = null; int mae = b.ima; if (!b.Modoru()) { O("dame", 0, .3f); return; } fx = mt.CX(mae); fy = mt.AY(mae); tx = mt.CX(b.ima); ty = mt.AY(b.ima); tobu = kuguru = false; modori = true; notta = true; ut = 0; ud = .07f; h.Do("aruku", 0); O("modosu", 0, .5f); msT = 99; }
        void Naosu() { if (b.te.Count == 0) return; while (b.Modoru()) { } ut = 9; ato.Clear(); te = null; h.Yameru(); O("nao", 0, .7f); tb.Kemuri(mt.CX(b.ima), mt.AY(b.ima) - 14); msT = 99; }
        void Tegakari()
        {
            ato.Clear(); te = b.Sagasu(true) ?? b.Sagasu(false); teModoru = 0; if (te != null) { if (te.Count > 3) te = te.GetRange(0, 3); teD = b.ima; tiT = 0; O("te", 0, .7f); return; }
            var d = new List<int>(b.te); while (b.Modoru()) { teModoru++; if (b.Sagasu(false) != null) break; } for (int i = b.te.Count; i < d.Count; i++) b.Aruku(d[i]); O("te", -3, .6f); Iu("ここからは、とどかない。" + teModoru + " 歩 もどろう"); tiT = 0;
        }

        // ---- 指とマウス：通ったますを順におぼえて、あとを追って走る ----
        int mae1 = -1; void Nazoru(Te q)
        {
            int c = mt.Masu(q.x, q.y); if (q.osu) { ato.Clear(); yubi = false; if (c < 0) return; yubi = true; mae1 = c; if (c == b.ima) return; if (Massugu(c)) return; int k = b.miti.IndexOf(c); if (k >= 0) { for (int i = b.miti.Count - 2; i >= k; i--) ato.Add(b.miti[i]); } return; }
            if (!q.ima && !q.hanasu) { yubi = false; return; } if (!yubi || c < 0 || c == mae1) return; int x = mae1 % men.w, y = mae1 / men.w, X = c % men.w, Y = c / men.w; for (int n = 0; (x != X || y != Y) && n < 20; n++) { if (Math.Abs(X - x) >= Math.Abs(Y - y)) x += Math.Sign(X - x); else y += Math.Sign(Y - y); int z = y * men.w + x; if (ato.Count == 0 || ato[ato.Count - 1] != z) ato.Add(z); } mae1 = c; if (q.hanasu) yubi = false;
        }
        bool Massugu(int c) { int x = b.ima % men.w, y = b.ima / men.w, X = c % men.w, Y = c / men.w; if (x != X && y != Y) return false; var l = new List<int>(); while (x != X || y != Y) { x += Math.Sign(X - x); y += Math.Sign(Y - y); int z = y * men.w + x; if (men.Ji(z) == '#' || b.ato[z]) return false; l.Add(z); } ato.AddRange(l); return true; }
        void Ou()
        {
            while (ato.Count > 0)
            {
                int c = ato[0]; ato.RemoveAt(0); if (c == b.ima || men.Ji(c) == '#' || men.Ji(c) == '=') continue; if (b.miti.Count > 1 && (b.miti[b.miti.Count - 2] == c)) { Modosu(); return; }
                for (int d = 0; d < 4; d++) { bool t_; if (b.Saki(b.ima, d, out t_) == c) { if (men.net[c] >= 0 && b.miti.Contains(c)) break; Ippo(d); return; } }
            }
        }

        // ---- 1 こま ----
        void Dn(D d) { dan = d; dT = 0; } Erabu er; int ugokiN; float botT; public int bot; public void Makaseru(int n) { bot = n; } public void Jibun() { bot = 0; }
        public override void Susumu(float dt, ref Te q)
        {
            t += dt; dT += dt; Botan1(); if (dan == D.Yasumi) { YasumiSusumu(dt, ref q); return; } mt.Susumu(dt); tb.Susumu(dt); h.Susumu(dt); Ugoku(dt); if (mihonAsobi && (q.osu || q.kettei || q.modoru || q.yasumi || dT > 22 && dan == D.Asobu)) { app.Dai(); return; }
            switch (dan)
            {
                case D.Hajime: if (dT > (nidome || men.asa ? .5f : 1.5f) || (q.osu || q.kettei || q.hidariOsu || q.migiOsu || q.ueOsu || q.sitaOsu) && dT > .35f) { Dn(D.Asobu); if (q.osu && mt.Masu(q.x, q.y) >= 0) Nazoru(q); } break;
                case D.Asobu: if (q.yasumi || q.osu && bP.In(q)) { Yasumi(); return; } Sousa(dt, ref q); break; case D.Kati: KatiSusumu(dt, ref q); break; case D.Kekka: KekkaSusumu(dt, ref q); break;
            }
        }
        void Sousa(float dt, ref Te q)
        {
            if (bot > 0) { if (ut >= 1 && (botT -= dt) < 0 && !b.Tuita) { botT = bot == 2 ? .0f : .22f; var z = b.Sagasu(true) ?? b.Sagasu(false); if (z != null) Ippo(z[0]); } if (ut >= 1 && b.Tuita) { Dn(D.Kati); KatiHajime(); } return; }
            if (ut >= 1 && b.Tuita) { Dn(D.Kati); KatiHajime(); return; } int d = q.ueOsu ? 0 : q.migiOsu ? 1 : q.sitaOsu ? 2 : q.hidariOsu ? 3 : -1; if (d >= 0) { ato.Clear(); saki = d; } if (q.modoru || q.kaeru || q.migi || q.osu && !men.asa && bM.In(q)) { ato.Clear(); saki = -1; Modosu(); return; } if (!men.asa) { if (q.osu && bN.In(q)) { Naosu(); return; } if (q.doro || q.osu && bT.In(q)) { Tegakari(); return; } } Nazoru(q);
            if (ut < 1) return; if (saki >= 0) { d = saki; saki = -1; int iri; bool t_; iri = b.Saki(b.ima, d, out t_); if (iri >= 0 && b.miti.Count > 1 && b.miti[b.miti.Count - 2] == iri && men.net[iri] < 0) Modosu(); else Ippo(d); } else Ou();
        }
        int saki = -1;
        void Ugoku(float dt)
        {
            koT += dt; bumpT += dt; msT += dt; mituT += dt; tiT += dt; float m = ut; if (ut < 1) { ut += dt / ud; if (ut >= 1) { ut = 1; if (!notta) Tuku(); if (ato.Count == 0 && saki < 0) h.Yameru(); } }
            int w = men.w * men.h; for (int i = 0; i < w; i++) { bool on = b.ato[i] && (ut >= 1 || modori || i != b.ima); mt.hm[i] = M.Tikaku(mt.hm[i], on ? 1 : 0, on ? 9 : 16, dt); } if (men.asa) for (int j = 1; j < men.h; j += 2) { } foreach (int i in men.toguti) mt.kie[i] = M.Tikaku(mt.kie[i], b.ato[i] && (ut >= 1 || i != b.ima) ? 0 : 1, 4.5f, dt); mt.mon = b.Nokori == 0; mt.sio = M.Tikaku(mt.sio, Ban.Hiku(b.ho) ? 1 : 0, 9, dt);
            float X = mt.CX(b.ima), Y = mt.AY(b.ima); if (ut < 1) { X = M.Lerp(fx, tx, ut); Y = M.Lerp(fy, ty, ut); } if (bumpT < .2f) { float k = M.Sin(bumpT / .2f * M.PI) * 7; X += Ban.DX[bumpD] * k; Y += Ban.DY[bumpD] * k; } h.x = X; h.y = Y; h.hop = tobu && ut < 1 ? ut * .999f : 0; if (dan != D.Kati && M.R() < dt * .5f) tb.Hana(M.R(0, E.VW), -4);
        }
        /// <summary>ますに着いた</summary>
        void Tuku()
        {
            int i = b.ima; if (kuguru) { O("kuguru", 0, .7f); tb.Wa(tx, ty - 14, E.C(0xa4f4e4)); tb.Wa(mt.CX(i), mt.AY(i) - 14, E.C(0xa4f4e4)); tb.Hikari(mt.CX(i), mt.AY(i), .9f, 0x40a090, .5f); } tb.Hajike(mt.CX(i), mt.AY(i) - 6, 3, 34); if (men.Ji(i) == '~') tb.Sibuki(mt.CX(i), mt.AY(i), 5);
            if (Array.IndexOf(men.toguti, i) >= 0) { int n = men.toguti.Length - b.Nokori; O("todoku", n, .8f); tb.Hajike(mt.CX(i), mt.AY(i) - 14, 9, 60); h.Do("oku", ato.Count > 0 ? .2f : .5f); if (b.Nokori == 0) { O("aku", 0, .8f, .25f); tb.Hikari(mt.CX(men.G), mt.CY(men.G), 1.4f, 0xe0a040, 1f); if (!men.asa) Iu("ぜんぶ とどいた。灯ろうの 門へ"); } }
            if (Array.IndexOf(men.suna, i) >= 0) { O("suna", 0, .7f); for (int k = 0; k < 7; k++) tb.Kirari(mt.CX(i), mt.CY(i) - 10, E.C(0xffe97c), 10, 40); }
            if (men.asa) { O("tiriri", b.ho % 5, .35f); int u = i - men.w, s = i + men.w; if (u >= 0 && men.Ji(u) == '#' && M.R() < .8f) tb.Hajike(mt.CX(u), mt.CY(u) + 14, 2, 26); }
            if (!b.Tuita && !b.Ugokeru) { Iu("行き止まり。来た道を もどろう"); O("owaru", 0, .5f); tiT = 0; teModoru = 1; }
        }

        // ---- 休み ----
        void Yasumi() { moto = dan; dan = D.Yasumi; er = new Erabu().Add("tuduke", "つづける").Add("nao", "はじめから").Add("oto", "音", () => app.Otoji()).Add("men", "面を えらぶ").Add("dai", "題の画面へ"); if (app.oya) er.Add("oya", "マップへ もどる"); O("osu"); }
        void YasumiSusumu(float dt, ref Te q) { er.Tate(cx, E.VH * .5f - er.b.Count * 16 + 12, 176, 26, 6); if (q.yasumi || q.modoru) { dan = moto; return; } var r = er.Susumu(dt, ref q, app.pg); if (r == null) return; if (r == "tuduke") dan = moto; else if (r == "nao") { dan = D.Asobu; Naosu(); } else if (r == "oto") app.Oto(); else if (r == "men") app.MenErabi(); else if (r == "dai") app.Dai(); else app.Chizu(); }
    }
}

// ひと休み：いつでも止められる札。音の大きさ、いまの めあて、手もとの落としもの、題や地図へもどる道
using System;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Yasumi
    {
        readonly App app; Erabu e; float t, otoT = 9; bool mati, yubi; string tasikame; public int oto = 2; static readonly string[] OTO = { "なし", "小", "中", "大" }; public bool Aru { get { return e != null; } }      // mati = 札を押した指が、はなれるのを待つ
        public Yasumi(App a) { app = a; int v; if (int.TryParse(a.pg.Yomu("oto") ?? "", out v)) oto = v & 3; a.pg.Yobu("oto" + oto); }
        string Otona() { return app.pg.Yomu("mute") == "1" ? OTO[0] : OTO[oto]; }
        void Otokae() { if (app.pg.Yomu("mute") != "1" || oto == 0) oto = (oto + 3) & 3; app.pg.Yobu("oto" + oto); app.pg.Kaku("oto", oto.ToString()); otoT = 0; }
        void Hirogeru() { t = 0; tasikame = null; e = new Erabu().Add("tuduke", "つづける").Add("oto", "音", Otona).Add("dai", "題の画面へ"); if (app.pg.Yomu("oya") == "1") e.Add("tizu", "地図へ もどる"); app.pg.Oto("kami", 0, .7f, 0, 0); app.pg.Yobu("yasumi 1"); }
        void Tojiru() { e = null; mati = true; app.pg.Yobu("yasumi 0"); }
        /// <summary>true なら、場面は止めておく</summary>
        public bool Susumu(float dt, ref Te te)
        {
            otoT += dt; if (te.osu) yubi = te.yubi; if (te.oto) Otokae();
            if (e == null)
            {
                if (mati) { if (!te.ima) mati = false; te.ima = te.osu = te.hanasu = false; }
                if (app.Kawari || app.ima.Yasumeru == 0 || !(te.yasumi || te.osu && te.x > E.VW - 38 && te.y < 42)) return false; Hirogeru(); return true;
            }
            t += dt; float x, y, w, h; Basyo(out x, out y, out w, out h); if (t > .15f && (te.yasumi || te.modoru || te.kaeru)) { Tojiru(); app.pg.Oto("erabu", -4, .7f, 0, 0); return true; } int mae = e.ima; var s = e.Susumu(dt, ref te, app.pg); if (e.ima != mae) tasikame = null;
            if (s == "tuduke") Tojiru(); else if (s == "oto") Otokae(); else if (s == "dai" || s == "tizu") { if (tasikame != s) tasikame = s; else if (s == "dai") { Tojiru(); app.Modoru(); } else app.pg.Yobu("quit"); }
            foreach (var b in e == null ? new List<Botan>() : e.b) if (b.id == "dai") b.ji = tasikame == "dai" ? "ほんとうに もどる？" : "題の画面へ"; else if (b.id == "tizu") b.ji = tasikame == "tizu" ? "ほんとうに もどる？" : "地図へ もどる"; return true;
        }
        static bool Tate { get { return E.VW <= E.VH; } }
        void Basyo(out float x, out float y, out float w, out float h) { int n = e.b.Count; if (Tate) { w = 340; h = 212 + n * 40; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - h) * .44f); e.Tate(E.VW * .5f, y + 178, 200, 32, 8); } else { w = 448; h = 232; x = M.Floor((E.VW - w) * .5f); y = M.Floor((E.VH - h) * .46f); e.Tate(x + w - 108, y + 50 + (4 - n) * 9, 176, 28, 8); } }
        public void Kaku()
        {
            uint fu = E.C(0x05060f);
            if (e == null)
            {
                int m = app.Kawari ? 0 : app.ima.Yasumeru; if (m == 1 && Katari.Aru) m = 2; if (m == 2) { float X = E.VW - 32; E.Mado(E.Get("mado_usu"), X, 8, 24, 24, 9); uint c = E.C(0xfff4dc, .85f); E.Hako(X + 8, 15, 3, 10, c); E.Hako(X + 13, 15, 3, 10, c); }
                if (otoT < 1.4f) { float a = M.C1((1.4f - otoT) * 4), X = E.VW * .5f; E.Mado(E.Get("mado_kuro"), X - 46, 8, 92, 26, 11, E.C(0xffffff, a)); E.Naka(16, X, 8, "音　" + Otona(), E.C(0xfff4dc, a), E.C(0x05060f, a)); } return;
            }
            float x, y, w, h, k = M.Out(t / .22f); Basyo(out x, out y, out w, out h); E.Hako(0, 0, E.VW, E.VH, E.C(0x05060f, .62f * k)); y += M.Floor((1 - k) * 14); E.Mado(E.Get("mado_kuro"), x, y, w, h, 13, E.C(0xffffff, k)); E.FutoNaka(E.VW * .5f, y + 11, "ひと休み", 0xffffff, 0xffe4b0, 0x4a1028, k); E.Hako(x + 18, y + 38, w - 36, 1, E.C(0xc9a45c, .8f * k));
            float lx = x + 24, ly = y + 50, lw = Tate ? w - 48 : 196; uint ki_ = E.C(0xffd890, k), si = E.C(0xf0ecff, k), us = E.C(0xa8b0c8, k); int n = Makuno(); var q = app.ki; if (n >= 0) { E.Moji(12, lx, ly, Maku.MEI[n] + (q.kaze > 0 ? "　向かい風" : ""), ki_, 9999, 0, fu); ly += 19; }
            var ar = app.ima as Aruku; if (ar != null && ar.Meate != null) { E.Tri3(lx + 3, ly + 6, ki_); E.Moji(12, lx + 12, ly, ar.Meate, si, 9999, 0, fu); ly += 19; }
            E.Moji(12, lx, ly, "聞いた声", us, 9999, 0, fu); for (int i = 0; i < Kiroku.KOE; i++) { int v = q.koe[i]; float X = lx + 76 + i * 14, Y = ly + 6; E.D(E.Get(v > 0 ? "hikari8" : "tuki0"), X, Y, v == 0 ? E.C(0xffffff, .8f * k) : E.C(v == 1 ? 0xff6a90 : 0x60b8ff, k), v > 0 ? 200 : 0); if (v > 0) E.D(E.Get("kira1"), X, Y, E.C(0xffffff, k)); } ly += 19;
            E.Moji(12, lx, ly, "落としもの", us, 9999, 0, fu); E.Moji(12, lx + 70, ly, "返した " + Kiroku.Kazu(q.kaesi) + "／" + Kiroku.MONO, si, 9999, 0, fu); ly += 17; string mo = ""; for (int i = 0; i < Kiroku.MONO; i++) if ((q.mono >> i & 1) != 0 && (q.kaesi >> i & 1) == 0) mo += (mo == "" ? "" : "、") + Aruku.OTOSI[i, 0].Replace("片方だけの、", "").Replace("片方だけの", ""); if (mo != "") { string o = Moji.Oru(12, "手もとに、" + mo, lw - 8); E.Moji(12, lx + 8, ly, o, si, 9999, 15, fu); ly += 15 * o.Split('\n').Length + 2; }
            if (q.ba < Kiroku.OWARI) { float Y = Tate ? y + 156 : y + h - 50; E.Moji(12, lx, Y, "記録は「" + Maku.NA[q.ba] + "」まで", us, 9999, 0, fu); }
            e.Kaku(k); E.Hako(x + 18, y + h - 29, w - 36, 1, E.C(0xc9a45c, .35f * k)); E.Naka(12, E.VW * .5f, y + h - 22, app.ima is Tatakai ? yubi || Tate ? "技を おして、つぎに 相手を おす" : "えらぶ　↑↓　　力をためる　←→　　決める　Enter" : yubi || Tate ? "行きたい所を おすと、歩きます" : "歩く　矢印　　話す　Enter　　とばす　X　　音　M", us, fu);
        }
        int Makuno() { var b = app.ima; var t_ = b as Tatakai; return t_ != null ? t_.ban == 1 ? 0 : t_.ban == 2 ? 1 : t_.ban == 3 ? 3 : 4 : b is Maku1 ? 0 : b is Maku2 ? 1 : b is Maku3 ? 2 : b is Maku4 ? 3 : b is Maku5 ? 4 : -1; }
    }
}

// 題の画面と、どこから始めるか
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    /// <summary>覚えておいた所から、場面を作る</summary>
    public static class Maku
    {
        public static readonly string[] NA = { "浜に着いた夜", "灯りの町", "鐘のあと", "灯守", "灯りの消えた浜", "影の子たち", "四人の夜", "引き潮の道", "塔の中", "灯台守の部屋", "灯りの部屋", "沖から来たもの", "夜明け" };
        public static Bamen Tukuru(int ba) { switch (ba) { case 1: return new Maku1(1); case 2: return new Maku1(2); case 3: return new Tatakai(1); case 4: return new Maku2(0); case 5: return new Tatakai(2); case 6: return new Maku3(0); case 7: return new Maku3(1); case 8: return new Maku4(0); case 9: return new Maku4(1); case 10: return new Maku4(2); case 11: return new Maku5(0); case 12: return new Maku5(1); default: return new Maku1(0); } }
        /// <summary>幕のはじめの番号（幕をえらぶ時）</summary>
        public static readonly int[] HAJIME = { 0, 4, 6, 8, 11 }; public static readonly string[] MEI = { "一　灯りの町", "二　暗い浜", "三　朝を待つ町", "四　塔の中", "五　沖の返事" };
    }

    public sealed class Daimei : Bamen
    {
        Erabu e = new Erabu(); int dan, kaze; bool dete; float ds;      // dan = 0 はじめ、1 消してよいか、2 幕をえらぶ
        public override void Hajime() { app.ba = app.se; app.se.iwamiti = false; app.Yoru(Sora.Akari); app.Teikoku(1, true); app.pg.Kyoku("hama", 0); var k = Kiroku.Yomu(app.pg.Yomu("kiroku")); if (k != null) app.ki = k; Narabe(0); }
        bool Semai { get { return dan == 0 && e.Kazu > 4 && E.VW > E.VH; } } float Ue { get { return E.VH * (dan == 2 ? .46f : Semai ? .545f : dan == 0 && e.Kazu > 2 ? .60f : .66f); } }      // Semai = 札が五つならぶ時は、つめて置く
        void Narabe(int d) { dan = d; e = new Erabu(); int b = app.ki.ba; bool sumi = b >= Kiroku.OWARI || app.pg.Yomu("sumi") == "1"; if (d == 0) { if (b > 0 && b < Kiroku.OWARI) e.Add("tuzuki", "つづきから"); e.Add("hajime", "はじめから"); if (sumi) { e.Add("kaze", "向かい風で はじめる"); e.Add("maku", "幕をえらぶ"); } if (app.pg.Yomu("oya") == "1") e.Add("tizu", "地図へ もどる"); } else if (d == 1) { e.Add("kesu", "はじめから 始める"); e.Add("yame", "やめる"); e.ima = 1; } else { for (int i = 0; i < 5; i++) e.Add("m" + i, Maku.MEI[i]); e.Add("yame", "もどる"); } }
        public override void Susumu(float dt, ref Te te)
        {
            if (dete) { ds += dt; return; } e.Tate(E.VW / 2, Ue, 190, dan == 2 || Semai ? 25 : 28, dan == 2 ? 5 : Semai ? 4 : 7); if (t < .6f) return; if (dan > 0 && (te.kaeru || te.modoru)) { Narabe(0); return; } var s = e.Susumu(dt, ref te, app.pg); if (s == null) return;
            if (s == "tuzuki") { dete = true; app.Kae(Maku.Tukuru(app.ki.ba), .8f); } else if (s == "hajime" || s == "kaze") { kaze = s == "kaze" ? 1 : 0; if (app.ki.ba > 0 && app.ki.ba < Kiroku.OWARI) Narabe(1); else Atarasiku(); } else if (s == "kesu") Atarasiku(); else if (s == "maku") Narabe(2); else if (s == "tizu") app.pg.Yobu("quit"); else if (s == "yame") Narabe(0); else if (s[0] == 'm') { int i = s[1] - '0'; if (i == 0) Array.Clear(app.ki.koe, 0, Kiroku.KOE); dete = true; app.Kae(Maku.Tukuru(Maku.HAJIME[i]), .8f); }
        }
        void Atarasiku() { app.ki = new Kiroku { kaze = kaze }; app.pg.Kaku("kiroku", app.ki.Dasu()); dete = true; app.He(new Maku1(0)); }
        public override void Kaku()
        {
            Koma.umi = -.12f + .10f * M.Sin(app.t * .21f); Koma.nure = Koma.umi + .16f; Koma.nami = .06f; Koma.ookii = 0; Koma.cx = -27.5f; Koma.cy = 4.1f; Koma.cz = 11.6f * .35f + 6.2f; Koma.pitch = .085f; Koma.kyo = 17; Koma.yaw = 0; Koma.fov = 32; Koma.boke0 = 3.4f; Koma.boke1 = 4.5f; Koma.bokeK = .06f; Koma.yoko = .74f; Koma.yx = Koma.yy = 0; Koma.gm = new float[] { 1, 1, 1, 0 }; Koma.Kamera(); app.se.Ie_ = 1; app.se.Tomosu(app.t, app.teikoku); app.Toudai(1);
            float a = M.C1((t - .2f) * 1.2f), x = E.VW / 2, y = E.VH * .14f; var s = E.Get("daiji"); E.X(s, x, y, 1, 1, 0, E.C(0xffffff, a)); if (dan != 2 && !Semai) E.Naka(12, x, y + s.h + 6, "第7章　第1話　吹上浜", E.C(0xffe8c8, a), E.C(0x0a0e22, a)); if (dan == 1) E.Naka(12, x, E.VH * .66f - 24, "途中の記録は、消えます", E.C(0xffc8b0, a), E.C(0x0a0e22, a)); if (dan == 0 && app.ki.ba > 0 && app.ki.ba < Kiroku.OWARI) E.Naka(12, x, Ue - (Semai ? 17 : 24), Maku.NA[app.ki.ba] + "まで" + (app.ki.kaze > 0 ? "（向かい風）" : ""), E.C(0xc8d8ff, a), E.C(0x0a0e22, a)); if (!dete) e.Kaku(M.C1((t - .6f) * 2));
        }
        public override string Nani() { return "dan" + dan; }
    }
}

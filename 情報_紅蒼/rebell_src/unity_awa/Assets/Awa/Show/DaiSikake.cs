// 泡の台で遊ぶ場面（3/4 仕掛け）。潮、泥つぼ、黒糖を渡す相手、巻き取り機
using System;
using System.Collections.Generic;

namespace Awa
{
    public sealed partial class Dai
    {
        // ---- 潮 ----
        const float SIOT = .40f; readonly bool[] sioR = new bool[Ban.ROW]; int sioMv; float sioAt;      // sioMv = いま動いている向き（0 = 止まっている）
        /// <summary>流れの段の、横のずれ。動き終えると 0</summary>
        float SioX(int r) { return sioMv == 0 || !sioR[r] ? 0 : -sioMv * 28 * (1 - M.IO((ck - sioAt) / SIOT)); }
        /// <summary>潮の通り道。つぎの向きへ、水と矢羽が流れる。動く前の一発は、明るくせまる</summary>
        void SioObi()
        {
            if (men.sio == null) return; bool su = g.sioN == 1, ima = sioMv != 0 && ck > sioAt; float hi = ima ? 1 : su ? .55f + .2f * M.Sin(t * 6) : .3f;
            foreach (int r in men.sio)
            {
                float y = fy + Ban.Y(r) - 12; E.Hako(fx, y, 308, 24, E.C(0x1f6fb0, .20f + .22f * hi)); E.Hako(fx, y + 5, 308, 14, E.C(0x46b4dc, .06f + .14f * hi));
                for (int i = 0; i < 22; i++) { float x = i * 14, w = M.Floor(M.Sin(x * .06f + sioK * .05f + r) * 1.6f + .5f); if (!sioR[Math.Max(0, r - 1)]) E.Hako(fx + x, y + w, 14, 1, E.C(0xa8ecff, .35f + .5f * hi)); if (!sioR[r + 1]) E.Hako(fx + x, y + 23 + w, 14, 1, E.C(0x8ad8f4, .25f + .4f * hi)); }
                for (int i = 0; i < 9; i++) { float x = M.Fr((i * .1137f + r * .37f) + sioK * (1 + i % 3 * .3f) / 340) * 330 - 12, yy = y + 4 + i * 7 % 17, w = 5 + i % 3 * 4, x0 = Math.Max(0, x), x1 = Math.Min(308, x + w); if (x1 > x0) E.Hako(fx + x0, yy, x1 - x0, 1, E.C(0xd8f8ff, .16f + .5f * hi)); }
                for (int i = 0; i < 4; i++) { float x = M.Fr(i * .25f + (r & 1) * .125f + sioK / 308) * 308; E.Hasi(ya, fx + x, y + 12, fx, fx + 308, E.C(0xbff2ff, .22f + .55f * hi)); }
            }
        }
        float sioK; Sp ya { get { return E.Get(sioMv > 0 || sioMv == 0 && g.SioMuki > 0 ? "yajiri" : "yajiril"); } }

        // ---- 泥つぼ ----
        void DoroMotu()
        {
            if (!TeAki) return; if (g.doro <= 0) { app.pg.Oto("dame", 0, .6f, 0, 0); Iu("泥は、もう ありません……。", 2, "worry"); return; }
            if (g.Doro()) { mihonA = 99; app.pg.Oto(g.doroTe ? "doro2" : "kae", 0, 1, -.4f, 0); if (g.doroTe) tb.Doro(ox, oy - 12, 4); }
        }
        void TuboKaku()
        {
            int n = g.doro - (g.doroTe ? 1 : 0); bool aru = g.doro > 0; if (aru && dan == 1 && !g.doroTe && !doroTukatta) Tubu.Akari(E.fg, ox, oy - 2, 34, E.C(0xb8a8ff, .30f + .18f * M.Sin(t * 4))); E.Hako(ox - 15, oy + 11, 30, 3, E.C(0x05040f, .45f)); E.D(E.Get("tubo"), ox, oy, aru ? E.SIRO : E.C(0x8a84a8)); if (aru) E.Kazu("dC", ox + 9, oy + 4, "×" + n, 0, E.SIRO);
        }

        // ---- 黒糖を、どちらの目に渡すか ----
        Erabu ers; float ersAt, ersT;
        void SatouSusumu(float dt, ref Te te)
        {
            hanasiMae = false; if (ers == null) { if (ck < ersAt || mati.Count > 0) return; ers = new Erabu(); ers.Add("0", "左の 目").Add("1", "右の 目"); ersT = 0; app.pg.Oto("fuda", 3, .8f, 0, 0); for (int i = 0; i < 2; i++) bs.Mehiraku(true, "maru", 99, i); }
            ersT += dt; ers.Yoko(fx + 154, fy + 200, 126, 28, 14); if (ersT < .2f) return; var r = ers.Susumu(dt, ref te, app.pg); if (r != null) Watasu(r[0] - '0');
        }
        public void Watasu(int i)
        {
            if (!g.matu) return; g.Watasu(i); ers = null; mihonA = 99; for (int j = 0; j < sina.Count; j++) if (sina[j].matu) { var s = sina[j]; s.matu = false; s.saki = i; s.x = fx + 154; s.y = fy + 80; s.at = ck - .34f; sina[j] = s; } bs.Mehiraku(true, "maru", 99, i); int k = 1 - i; if (g.meA[k]) bs.Mehiraku(true, k == 0 ? "itazura" : "naname", 99, k); else bs.Mehiraku(false, "nemui", 99, k); Iu(i == 0 ? "左の みなさん、どうぞ。" : "右の みなさん、どうぞ。", 2.6f, "joy");
        }
        void SatouKaku()
        {
            if (ers == null || !g.matu) return; float a = M.Back(ersT / .25f, 1.2f), w = 290, hh = 112 * a, x = fx + 154 - w * .5f, y = fy + 190 - hh * .5f; if (hh < 24) return; E.Mado(E.Get("mado_ban"), x, y, w, hh, 11); if (a < .9f) return; E.Naka(12, fx + 154, fy + 146, "黒糖を、どちらに わたす？", E.C(0xfff6de), E.C(0x0a0614)); string[] s = { "うその線を 見せる", "線を 消してしまう" }; ers.Kaku(M.C1(ersT * 5)); for (int i = 0; i < 2; i++) E.Naka(12, ers.b[i].x + 63, fy + 172, s[i], E.C(i == 0 ? 0xffb09a : 0xd8b8ff), E.C(0x0a0614));
        }

        // ---- 巻き取り機（12 面） ----
        int meS = 1, kuriMae; float kutiK, hazure = -1, saigoT = 99, agari, kikT = 99, meT; string kik;
        void KikaiSusumu(float dt)
        {
            if (!men.kikai) return;
            if (dan == 1 && tl < 0 && mati.Count == 0 && g.ki <= 2)
            {
                float a = g.ban.oy; int n = g.Susumu(dt); if (g.kuri != kuriMae) { for (int r = Ban.ROW - 1; r >= 0; r--) for (int c = 0; c < Ban.COL; c++) { jx[r, c] = r < 2 ? 0 : jx[r - 2, c]; jy[r, c] = r < 2 ? 0 : jy[r - 2, c]; jvx[r, c] = r < 2 ? 0 : jvx[r - 2, c]; jvy[r, c] = r < 2 ? 0 : jvy[r - 2, c]; } kuriMae = g.kuri; }
                kutiK += g.ban.oy > a ? dt * (g.ki == 1 ? 1 : 1.6f) : -dt * 7; for (int i = 0; i < n; i++) { Modosu(); app.pg.Oto("maki", nuno.Count % 5, .8f, 0, 0); } if (g.kati != Kati.Tuzuku) { Sikujiri(g.kati); return; }
                if (g.ban.Soko() > 206 && ck > keikokuT) { keikokuT = ck + 7; app.pg.Oto("nokori", 0, 1, 0, 0); Iu("わっ、もう そこまで……！", 2.2f, "worry"); }
            }
            if (hazure > 0) { if (tl >= 0 || mati.Count > 0 || oti.Count > 0) return; hazure -= dt; if (hazure <= 0) SaigoHajime(); }
        }
        float keikokuT;
        /// <summary>布が、一段 巻き戻される。糸が、機械の目へもどっていく</summary>
        void Modosu(bool miseru = true)
        {
            if (nuno.Count == 0) { kari++; return; } int c = nuno[nuno.Count - 1]; float y = OsaY(nuno.Count); nuno.RemoveAt(nuno.Count - 1); meT = 1; if (!miseru) return; float x = lx + 74 + M.R(-34, 34); ito.Add(new Ito { x0 = x, y0 = y, cx = (x + fx + 154) * .5f + M.R(-20, 20), cy = Math.Min(y, fy - 10) - M.R(10, 50), at = ck, dur = M.R(.5f, .62f), iro = c, saki = 1 });
        }
        void KikaiKawari() { if (g.ki == 2) { bs.mawari = 2.6f; meS = 2; meT = 1; KikaiIu("巻キ戻シ、開始。", 3.2f); Iu("……布が、もどされてる！", 3.4f, "surprise"); h.Do("odoroki", 1.4f); app.pg.Kyoku(uta, 3); } else if (g.ki == 3) { dan = 7; menT = 0; yaI = -1; iu = null; } }
        void KikaiIu(string s, float byou) { kik = s; kikT = 0; kikL = byou; kikH = 17; app.pg.Oto("kikaigo", 0, 1, 0, .05f); } float kikL, kikH = 17;

        void SaigoHajime() { g.Saigo(); hazure = -1; nuno.Clear(); nuno.AddRange(g.nuno); kari = 0; Array.Clear(jx, 0, jx.Length); Array.Clear(jy, 0, jy.Length); Array.Clear(jvx, 0, jvx.Length); Array.Clear(jvy, 0, jvy.Length); saigoT = 0; okuri = 1; kaeT = 1; mihonA = 99; app.pg.Oto("sio", 3, .7f, 0, 0); }

        /// <summary>台の上にかぶさる、機械の口。目と、まわる胴</summary>
        void KikaiKaku()
        {
            if (!men.kikai) return; float X = fx + 154, Y = fy - 10; if (dan == 0) Y -= 60 * (1 - M.Out(menT / .7f)); int s = dan >= 2 && dan <= 4 ? 0 : meS; E.D(E.Get("kuti"), X, Y); int[] A = { 44, 100, 252, 308 };
            foreach (int a in A) for (int i = 0; i < 4; i++) { float k = M.Fr(i * .25f + kutiK * .5f * (a < 176 ? 1 : -1)) * 9, x = X - 176 + a - 21; E.Hako(x, Y - 16 + 14 + k, 42, 1, E.C(s == 0 ? 0x4a3a6a : Iro5.NAKA[1 + (i + a / 50) % 5], .85f)); E.Hako(x, Y - 16 + 14 + k, 42, 1, E.C(0xffffff, .10f + .25f * M.Sin(k / 9 * M.PI))); }
            if (s > 0) Tubu.Akari(E.fg, X, Y, 30 + meT * 14, E.C(s == 1 ? 0xff4cb0 : s == 2 ? 0xff3030 : 0x7cffa0, .30f + .25f * meT)); E.D(E.Get("kme" + s), X, Y, E.SIRO, 0, (int)(meT * 110)); if (s > 0) Tubu.Akari(E.hikari, X, Y, 90, E.C(s == 1 ? 0x70205a : s == 2 ? 0x7a1420 : 0x2a7a4a, .7f));
        }
        /// <summary>機械のことば。口の下に出る</summary>
        void KikaiKotoba()
        {
            if (kik == null || kikT > kikL) return; int f = dan == 7 ? 16 : 12; float w = E.Haba(f, kik) + 34; int gyo = 1; foreach (var c in kik) if (c == '\n') gyo++; float hh = gyo * (f + 6) + 14, x = fx + 154 - w * .5f, y = fy + (dan == 7 && kiY > 0 ? 172 : 17) + (1 - M.Back(kikT * 6)) * -8, a = M.C1((kikL - kikT) * 6); E.Mado(E.Get("mado_kaiwa"), x, y, w, hh, 11, E.C(0xffffff, a)); for (int i = 0; i < 6; i++) E.Hako(fx + 154 - 6 + i, y - i + 1, 12 - i * 2, 1, E.C(0xe6a65c, a)); E.Moji(f, x + 17, y + 8, kik, E.C(meS == 3 ? 0xc8ffd0 : 0xffb4e0, a), (int)(kikT * kikH), f + 6, E.C(0x05040f, a));
        }
    }
}
